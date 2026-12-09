import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleTools } from "@/components/article-tools";
import { BookmarkButton } from "@/components/bookmark-button";
import { DemoNotice } from "@/components/demo-notice";
import { categories, demoStories, formatLocalTime, getStory } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return demoStories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug);
  return story
    ? {
        title: story.title,
        description: story.summary,
        robots: { index: false, follow: false },
      }
    : {};
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();

  const category = categories.find((item) => item.name === story.category);

  return (
    <main id="main-content" className="article-main">
      <div className="page-width">
        <DemoNotice />
        <header className="article-header">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            {category && <> / <Link href={`/category/${category.slug}`}>{category.name}</Link></>}
          </div>
          <div className="story-meta">
            <span className="label-chip label-chip--demo">DEMO</span>
            <span>{story.category}</span>
          </div>
          <h1 className="article-headline">{story.title}</h1>
          <p className="article-summary">{story.summary}</p>
          <div className="article-source-row">
            <span>Source: demo placeholder · no publisher</span>
            <span>Author: not available</span>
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
            <h2>Corrections & updates</h2>
            <p>
              See our <Link href="/corrections">corrections policy</Link> or{" "}
              <Link href="/contact">report an error</Link>.
            </p>
          </article>
          <aside className="article-aside">
            <h2>Source references</h2>
            <p>
              No original article is linked because this is placeholder
              content, not a real report.
            </p>
            <Link href="/sources">Read our source policy</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
