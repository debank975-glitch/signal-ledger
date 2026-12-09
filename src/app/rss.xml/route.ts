import { getPublishedStories } from "@/lib/db/published-content";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: Request) {
  const origin = escapeXml(
    new URL(process.env.SITE_URL || request.url).origin,
  );
  const stories = await getPublishedStories(50);
  const items = stories.map((story) => {
    const url = `${origin}/story/${encodeURIComponent(story.slug)}`;
    const publicationDate = story.publishedAt
      ? new Date(story.publishedAt).toUTCString()
      : "";
    return `    <item>
      <title>${escapeXml(story.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="false">${escapeXml(story.id)}</guid>
      <description>${escapeXml(story.summary)}</description>
      <category>${escapeXml(story.category)}</category>
      ${story.sourceName ? `<source>${escapeXml(story.sourceName)}</source>` : ""}
      ${publicationDate ? `<pubDate>${escapeXml(publicationDate)}</pubDate>` : ""}
    </item>`;
  }).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Signal Ledger</title>
    <link>${origin}</link>
    <description>Published technology reporting with direct links to original sources.</description>
    <language>en</language>
${items}
  </channel>
</rss>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}
