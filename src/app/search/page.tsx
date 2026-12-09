import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoNotice } from "@/components/demo-notice";
import { StoryCard } from "@/components/story-card";
import { demoStories, type Story } from "@/lib/content";
import { getPublishedStories } from "@/lib/db/published-content";

export const metadata: Metadata = {
  title: "Search",
  description: "Search published technology reporting from Signal Ledger.",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ q?: string; topic?: string; label?: string }>;
};

export default function SearchPage({ searchParams }: Props) {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <header className="page-heading">
          <div className="breadcrumb">Search</div>
          <h1>Search the coverage</h1>
          <p>Search published summaries and their original publisher attribution.</p>
        </header>
        <form className="search-page-form" action="/search" method="get" role="search">
          <label className="visually-hidden" htmlFor="query">Search terms</label>
          <input id="query" type="search" name="q" placeholder="Try a topic or phrase" />
          <button type="submit">Search</button>
        </form>
        <Suspense fallback={<p className="empty-state">Loading demo stories…</p>}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function SearchResults({ searchParams }: Props) {
  const { q = "", topic = "", label = "" } = await searchParams;
  await connection();
  const term = q.trim().toLowerCase();
  const liveStories = await getPublishedStories(500);
  const sourceStories = liveStories.length > 0 ? liveStories : demoStories;
  const results: Story[] = sourceStories.filter((story) => {
    const matchesText =
      !term ||
      `${story.title} ${story.summary} ${story.category}`.toLowerCase().includes(term);
    const matchesTopic = !topic || story.category.toLowerCase().includes(topic.toLowerCase());
    const matchesLabel = !label || story.label === label;
    return matchesText && matchesTopic && matchesLabel;
  });

  return (
    <>
      <DemoNotice live={liveStories.length > 0} />
      <div className="section-heading">
        <h2>
          {term
            ? `Results for “${q}”`
            : liveStories.length
              ? "Latest published stories"
              : "Demo stories"}
        </h2>
        <span className="quiet-note">
          {results.length} {liveStories.length ? "published results" : "demo results"}
        </span>
      </div>
      {results.length ? (
        <div className="story-grid">
          {results.map((story) => <StoryCard key={story.id} story={story} />)}
        </div>
      ) : (
        <p className="empty-state">
          No published stories match that search.
        </p>
      )}
    </>
  );
}
