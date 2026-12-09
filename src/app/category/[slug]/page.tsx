import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoNotice } from "@/components/demo-notice";
import { StoryCard } from "@/components/story-card";
import { categories, demoStories, getCategory, type Story } from "@/lib/content";
import {
  filterStoriesByDateRange,
  getPublishedStoriesByCategory,
} from "@/lib/db/published-content";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ label?: string; source?: string; date?: string }>;
};

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  return category
    ? {
        title: category.name,
        description: `Technology coverage and verified reporting for ${category.name}.`,
      }
    : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <header className="page-heading">
          <div className="breadcrumb">
            <Link href="/">Home</Link> / {category.name}
          </div>
          <h1>{category.name}</h1>
          <p>
            Published reports appear with direct links to their original sources.
          </p>
        </header>

        <div className="category-layout">
          <section aria-labelledby="category-stories-heading">
            <div className="section-heading">
              <h2 id="category-stories-heading">Stories</h2>
              <span className="quiet-note">Published reports and clearly marked examples</span>
            </div>
            <Suspense fallback={<p className="empty-state">Loading demo stories…</p>}>
              <CategoryStories categoryName={category.name} searchParams={searchParams} />
            </Suspense>
          </section>
          <Suspense fallback={<p className="empty-state">Loading filters…</p>}>
            <CategoryFilters searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function CategoryStories({
  categoryName,
  searchParams,
}: {
  categoryName: string;
  searchParams: Props["searchParams"];
}) {
  const filters = await searchParams;
  await connection();
  const liveStories = await getPublishedStoriesByCategory(categoryName);
  const sourceStories = filterStoriesByDateRange(
    liveStories.length > 0 ? liveStories : demoStories,
    filters.date ?? "any",
  );
  const stories: Story[] = sourceStories.filter((story) => {
    if (story.category !== categoryName) return false;
    if (filters.label && filters.label !== "all" && filters.label !== story.label) {
      return false;
    }
    if (
      filters.source &&
      !story.sourceName?.toLowerCase().includes(filters.source.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  if (!stories.length) {
    return (
      <p className="empty-state">
        No published stories or demo examples match this category and filter.
      </p>
    );
  }

  return (
    <>
      <DemoNotice live={liveStories.length > 0} />
      {liveStories.length > 0 && (
        <p className="quiet-note">{stories.length} published stories</p>
      )}
      <div className="story-grid">
        {stories.map((story) => <StoryCard key={story.id} story={story} />)}
      </div>
    </>
  );
}

async function CategoryFilters({ searchParams }: { searchParams: Props["searchParams"] }) {
  const filters = await searchParams;
  return (
    <form className="category-filter" method="get">
      <h2>Filter stories</h2>
      <label>
        Label
        <select name="label" defaultValue={filters.label ?? "all"}>
          <option value="all">All labels</option>
          <option value="BREAKING">Breaking</option>
          <option value="ANALYSIS">Analysis</option>
          <option value="OPINION">Opinion</option>
          <option value="RESEARCH">Research</option>
          <option value="PRESS RELEASE">Press release</option>
          <option value="EXPLAINER">Explainer</option>
          <option value="DEMO">Demo placeholder</option>
        </select>
      </label>
      <label>
        Source
        <input
          name="source"
          type="search"
          defaultValue={filters.source ?? ""}
          placeholder="Publisher name"
        />
      </label>
      <label>
        Date range
        <select name="date" defaultValue={filters.date ?? "any"}>
          <option value="any">Any time</option>
          <option value="week">Past week</option>
          <option value="month">Past month</option>
        </select>
      </label>
      <button type="submit">Apply filters</button>
    </form>
  );
}
