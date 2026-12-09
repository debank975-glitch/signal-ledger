import { supabaseRequest } from "@/lib/db/supabase-rest";

export type PendingStory = {
  id: string;
  slug: string;
  display_title: string;
  summary: string | null;
  category: string;
  label: string;
  created_at: string;
  source_articles: {
    title: string;
    canonical_url: string;
    author: string | null;
    published_at: string | null;
    sources: { name: string } | null;
  }[];
};

async function getReviewStories(
  status: "pending-review" | "hidden",
): Promise<PendingStory[]> {
  return supabaseRequest<PendingStory[]>("story_clusters", {
    method: "GET",
    query: {
      select:
        "id,slug,display_title,summary,category,label,created_at,source_articles(title,canonical_url,author,published_at,sources(name))",
      status: `eq.${status}`,
      is_demo: "eq.false",
      order: "created_at.desc",
      limit: "100",
    },
  });
}

export async function getPendingStories(): Promise<PendingStory[]> {
  return getReviewStories("pending-review");
}

export async function getHiddenStories(): Promise<PendingStory[]> {
  return getReviewStories("hidden");
}
