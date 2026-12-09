import type { Story } from "@/lib/content";
import { supabaseRequest } from "@/lib/db/supabase-rest";

const storySelect =
  "id,slug,display_title,summary,category,label,featured,created_at,updated_at,source_articles(id,canonical_url,title,author,published_at,source_updated_at,image_url,image_credit,is_primary,sources(name))";

type SourceArticleRow = {
  id: string;
  canonical_url: string;
  title: string;
  author: string | null;
  published_at: string | null;
  source_updated_at: string | null;
  image_url: string | null;
  image_credit: string | null;
  is_primary: boolean;
  sources: {
    name: string;
  } | null;
};

type ClusterRow = {
  id: string;
  slug: string;
  display_title: string;
  summary: string | null;
  category: string;
  label: Story["label"];
  featured: boolean;
  created_at: string;
  updated_at: string;
  source_articles: SourceArticleRow[];
};

function toStory(row: ClusterRow): Story {
  const primary =
    row.source_articles.find((article) => article.is_primary) ??
    row.source_articles[0];

  return {
    id: row.id,
    slug: row.slug,
    title: row.display_title,
    summary: row.summary ?? "Summary pending editorial review.",
    category: row.category,
    label: row.label,
    sourceName: primary?.sources?.name ?? null,
    sourceUrl: primary?.canonical_url ?? null,
    author: primary?.author ?? null,
    publishedAt: primary?.published_at ?? row.created_at,
    updatedAt: row.updated_at,
    imageUrl: primary?.image_url ?? null,
    imageCredit: primary?.image_credit ?? null,
    demo: false,
  };
}

async function queryPublishedStories(
  query: Record<string, string>,
): Promise<Story[]> {
  if (
    !process.env.SUPABASE_URL ||
    !(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  ) {
    return [];
  }

  const rows = await supabaseRequest<ClusterRow[]>("story_clusters", {
    method: "GET",
    query: {
      select: storySelect,
      status: "eq.published",
      is_demo: "eq.false",
      order: "updated_at.desc",
      limit: "500",
      ...query,
    },
  });
  return rows.map(toStory);
}

export async function getPublishedStories(limit = 24): Promise<Story[]> {
  return queryPublishedStories({
    limit: String(Math.min(Math.max(Math.floor(limit), 1), 500)),
  });
}

export async function getPublishedStoryBySlug(slug: string): Promise<Story | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const stories = await queryPublishedStories({ slug: `eq.${slug}`, limit: "1" });
  return stories[0] ?? null;
}

export async function getPublishedStoriesByCategory(
  category: string,
): Promise<Story[]> {
  const stories = await queryPublishedStories({});
  return stories.filter((story) => story.category === category);
}

export function filterStoriesByDateRange(
  stories: Story[],
  range: string,
): Story[] {
  const maxAgeDays =
    range === "week" ? 7 : range === "month" ? 30 : null;
  if (maxAgeDays === null) return stories;

  const cutoff = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  return stories.filter((story) => {
    if (!story.publishedAt) return false;
    const timestamp = new Date(story.publishedAt).getTime();
    return Number.isFinite(timestamp) && timestamp >= cutoff;
  });
}
