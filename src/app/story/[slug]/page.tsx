import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArticleTools } from "@/components/article-tools";
import { BookmarkButton } from "@/components/bookmark-button";
import { DemoNotice } from "@/components/demo-notice";
import { categories, demoStories, formatLocalTime, getStory } from "@/lib/content";
import { getPublishedStoryBySlug } from "@/lib/db/published-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return demoStories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug) ?? (await getPublishedStoryBySlug(slug));
  return story
    ? {
        title: story.title,
        description: story.summary,
        robots: { index: false, follow: false },
      }
    : { title: "Story not found", robots: { index: false, follow: false } };
}

export default function StoryPage({ params }: Props) {
  return (
    <Suspense fallback={<main className="article-main page-width">Loading story…</main>}>
      <StoryContent params={params} />
    </Suspense>
  );
}

async function StoryContent({ params }: Props) {
  const { slug } = await params;
  const demoStory = getStory(slug);
  if (!demoStory) await connection();
  const story = demoStory ?? (await getPublishedStoryBySlug(slug));
  if (!story) notFound();

  const category = categories.find((item) => item.name === story.category);

  return (
    <main id="main-content" className="article-main">
      <div className="page-width">
        <DemoNotice live={!story.demo} />
        <header className="article-header">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            {category && <> / <Link href={`/category/${category.slug}`}>{category.name}</Link></>}
          </div>
          <div className="story-meta">
            <span className={story.demo ? "label-chip label-chip--demo" : "label-chip"}>
              {story.demo ? "DEMO" : story.label}
            </span>
            <span>{story.category}</span>
          </div>
          <h1 className="article-headline">{story.title}</h1>
          <p className="article-summary">{story.summary}</p>
          <div className="article-source-row">
            <span>
              Source: {story.sourceName ?? (story.demo ? "demo placeholder · no publisher" : "not available")}
            </span>
            <span>Author: {story.author ?? "not available"}</span>
            <time>Published: {formatLocalTime(story.publishedAt)}</time>
            <time>Updated: {formatLocalTime(story.updatedAt)}</time>
          </div>
          <div className="article-toolbar">
            <BookmarkButton storyId={story.id} />
            <span className="quiet-note">Reading time: demo text only</span>
            <ArticleTools title={story.title} summary={story.summary} />
          </div>
        </header>

        <div className="article-body-layout">
          <article className="article-body" id="article-copy" data-text-scale="1">
            {story.demo ? (
              <>
                <h2>About this sample</h2>
                <p>
                  This page demonstrates the article layout. It contains no real
                  reporting, verified claims, publisher material, or current news.
                </p>
                <p>
                  When live coverage is connected, this space will distinguish
                  Signal Ledger&apos;s original summary from the publisher&apos;s
                  reporting and include source references and any necessary
                  corrections.
                </p>
                <h2>Key takeaways</h2>
                <p>
                  No takeaways are shown for demo content. The site will not
                  generate factual takeaways without supporting source material.
                </p>
              </>
            ) : (
              <>
                <h2>Editorial summary</h2>
                <p>{story.summary}</p>
                <p>
                  This is Signal Ledger&apos;s summary of the linked report. The
                  full article remains with its original publisher.
                </p>
              </>
            )}
            <h2>Corrections & updates</h2>
            <p>
              See our <Link href="/corrections">corrections policy</Link> or{" "}
              <Link href="/contact">report an error</Link>.
            </p>
          </article>
          <aside className="article-aside">
            <h2>Source references</h2>
            {story.sourceUrl ? (
              <p>
                <Link href={story.sourceUrl} target="_blank" rel="noreferrer">
                  Read the original report at {story.sourceName ?? "the publisher"}
                </Link>
              </p>
            ) : (
              <p>No original article is linked because this is demo content.</p>
            )}
            <Link href="/sources">Read our source policy</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
