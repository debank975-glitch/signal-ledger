import { createHash } from "node:crypto";
import Parser from "rss-parser";
import type { SourceConfig } from "@/config/sources";
import { supabaseRequest } from "@/lib/db/supabase-rest";

const parser = new Parser();
const MAX_FEED_BYTES = 2_000_000;
const MAX_FEED_ITEMS = 30;

type DatabaseRow = { id: string };
type ExistingArticle = { id: string; is_primary: boolean };
type NormalizedItem = {
  title: string;
  url: string;
  externalId: string | null;
  author: string | null;
  publishedAt: string | null;
};

export type FeedRunResult = {
  source: string;
  status: "completed" | "failed";
  itemsSeen: number;
  itemsAdded: number;
  itemsSkipped: number;
  errorCode?: string;
};

function normalizeTitle(title: string): string {
  return title
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&amp;/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function titleFingerprint(title: string): string | null {
  const normalized = normalizeTitle(title);
  return normalized
    ? createHash("sha256").update(normalized).digest("hex")
    : null;
}

function safeArticleUrl(value: string, source: SourceConfig): string | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !source.articleHosts?.includes(url.hostname)
    ) {
      return null;
    }
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return null;
  }
}

function normalizeItem(
  item: Parser.Item,
  source: SourceConfig,
): NormalizedItem | null {
  const title = item.title?.replace(/\s+/g, " ").trim();
  const url = item.link ? safeArticleUrl(item.link, source) : null;
  if (!title || title.length > 300 || !url) return null;

  const published = item.isoDate ?? item.pubDate;
  const publishedDate = published ? new Date(published) : null;

  return {
    title,
    url,
    externalId: item.guid?.slice(0, 500) ?? null,
    author: item.creator?.slice(0, 200) ?? null,
    publishedAt:
      publishedDate && !Number.isNaN(publishedDate.getTime())
        ? publishedDate.toISOString()
        : null,
  };
}

async function fetchFeed(source: SourceConfig): Promise<Parser.Output<Parser.Item>> {
  if (!source.feedUrl || !source.articleHosts?.length) {
    throw new Error("Enabled feed is missing an endpoint or article host allowlist.");
  }

  const response = await fetch(source.feedUrl, {
    headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12_000),
  });

  if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}.`);
  const declaredBytes = Number(response.headers.get("content-length") ?? 0);
  if (declaredBytes > MAX_FEED_BYTES) {
    throw new Error("Feed response exceeded the size limit.");
  }
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Feed response had no readable body.");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_FEED_BYTES) {
      await reader.cancel();
      throw new Error("Feed response exceeded the size limit.");
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const xml = new TextDecoder().decode(body);
  if (
    !contentType.includes("xml") &&
    !/^\s*(<\?xml\b|<rss\b|<feed\b)/i.test(xml)
  ) {
    throw new Error("Feed response was not XML.");
  }

  return parser.parseString(xml);
}

async function getOrCreateCluster(
  item: NormalizedItem,
): Promise<{ id: string; created: boolean }> {
  const fingerprint = titleFingerprint(item.title);
  if (!fingerprint) throw new Error("Could not normalize source headline.");

  const query = {
    select: "id",
    title_fingerprint: `eq.${fingerprint}`,
    is_demo: "eq.false",
    limit: "1",
  };
  const existing = await supabaseRequest<DatabaseRow[]>("story_clusters", {
    method: "GET",
    query,
  });
  if (existing[0]) return { id: existing[0].id, created: false };

  const inserted = await supabaseRequest<DatabaseRow[]>("story_clusters", {
    method: "POST",
    query: { on_conflict: "title_fingerprint" },
    body: [{
      slug: `story-${fingerprint.slice(0, 24)}`,
      display_title: item.title,
      title_fingerprint: fingerprint,
      summary: null,
      summary_status: "needs-review",
      category: "uncategorized",
      tags: [],
      label: "UNCLASSIFIED",
      status: "pending-review",
      is_demo: false,
      featured: false,
    }],
    prefer: "resolution=ignore-duplicates,return=representation",
  });
  if (inserted[0]) return { id: inserted[0].id, created: true };

  const raced = await supabaseRequest<DatabaseRow[]>("story_clusters", {
    method: "GET",
    query,
  });
  if (!raced[0]) throw new Error("Could not retrieve the clustered source story.");
  return { id: raced[0].id, created: false };
}

async function upsertSource(source: SourceConfig): Promise<string> {
  const rows = await supabaseRequest<DatabaseRow[]>("sources", {
    method: "POST",
    query: { on_conflict: "slug" },
    body: [{
      slug: source.slug,
      name: source.name,
      tier: source.tier,
      badge: source.badge,
      feed_url: source.feedUrl,
      feed_status: "ready",
      approved: true,
      ingestion_enabled: true,
    }],
    prefer: "resolution=merge-duplicates,return=representation",
  });
  if (!rows[0]) throw new Error(`Could not sync approved source ${source.slug}.`);
  return rows[0].id;
}

async function upsertArticle(
  sourceId: string,
  clusterId: string,
  clusterCreated: boolean,
  item: NormalizedItem,
): Promise<boolean> {
  const query = {
    select: "id,is_primary",
    source_id: `eq.${sourceId}`,
    canonical_url: `eq.${item.url}`,
    limit: "1",
  };
  const existing = await supabaseRequest<ExistingArticle[]>("source_articles", {
    method: "GET",
    query,
  });
  const prior = existing[0];

  await supabaseRequest<DatabaseRow[]>("source_articles", {
    method: "POST",
    query: { on_conflict: "source_id,canonical_url" },
    body: [{
      source_id: sourceId,
      cluster_id: clusterId,
      external_id: item.externalId,
      canonical_url: item.url,
      title: item.title,
      author: item.author,
      published_at: item.publishedAt,
      last_seen_at: new Date().toISOString(),
      ...(prior
        ? { is_primary: prior.is_primary }
        : { is_primary: clusterCreated }),
    }],
    prefer: "resolution=merge-duplicates,return=representation",
  });

  return !prior;
}

export async function runIngestion(
  runId: string,
  sources: SourceConfig[],
): Promise<{ results: FeedRunResult[]; itemsAdded: number; itemsSeen: number }> {
  const results: FeedRunResult[] = [];
  let itemsAdded = 0;
  let itemsSeen = 0;

  for (const source of sources) {
    let seen = 0;
    let added = 0;
    let skipped = 0;

    try {
      const sourceId = await upsertSource(source);
      const feed = await fetchFeed(source);
      for (const rawItem of feed.items.slice(0, MAX_FEED_ITEMS)) {
        seen += 1;
        const item = normalizeItem(rawItem, source);
        if (!item) {
          skipped += 1;
          continue;
        }

        const cluster = await getOrCreateCluster(item);
        if (await upsertArticle(sourceId, cluster.id, cluster.created, item)) {
          added += 1;
        }
      }

      await supabaseRequest<DatabaseRow[]>("ingestion_run_sources", {
        method: "POST",
        body: [{
          run_id: runId,
          source_id: sourceId,
          status: "completed",
          items_seen: seen,
        }],
        prefer: "return=representation",
      });
      results.push({ source: source.slug, status: "completed", itemsSeen: seen, itemsAdded: added, itemsSkipped: skipped });
      itemsAdded += added;
      itemsSeen += seen;
    } catch (error) {
      console.error(`Ingestion failed for ${source.slug}:`, error);
      results.push({
        source: source.slug,
        status: "failed",
        itemsSeen: seen,
        itemsAdded: added,
        itemsSkipped: skipped,
        errorCode: "feed-processing-failed",
      });

      try {
        const sourceRows = await supabaseRequest<DatabaseRow[]>("sources", {
          method: "GET",
          query: { select: "id", slug: `eq.${source.slug}`, limit: "1" },
        });
        if (sourceRows[0]) {
          await supabaseRequest<DatabaseRow[]>("ingestion_run_sources", {
            method: "POST",
            body: [{
              run_id: runId,
              source_id: sourceRows[0].id,
              status: "failed",
              items_seen: seen,
              error_code: "feed-processing-failed",
            }],
            prefer: "return=representation",
          });
        }
      } catch (recordError) {
        console.error(`Could not record failure for ${source.slug}:`, recordError);
      }
      itemsAdded += added;
      itemsSeen += seen;
    }
  }

  return { results, itemsAdded, itemsSeen };
}

export async function createIngestionRun(): Promise<string> {
  const rows = await supabaseRequest<DatabaseRow[]>("ingestion_runs", {
    method: "POST",
    body: [{}],
    prefer: "return=representation",
  });
  if (!rows[0]) throw new Error("Could not create ingestion run record.");
  return rows[0].id;
}

export async function finishIngestionRun(
  runId: string,
  result: { status: "completed" | "partial" | "failed"; itemsAdded: number; itemsSeen: number; errorCount: number },
): Promise<void> {
  await supabaseRequest<DatabaseRow[]>("ingestion_runs", {
    method: "PATCH",
    query: { id: `eq.${runId}` },
    body: {
      finished_at: new Date().toISOString(),
      status: result.status,
      items_added: result.itemsAdded,
      items_seen: result.itemsSeen,
      error_count: result.errorCount,
    },
    prefer: "return=representation",
  });
}
