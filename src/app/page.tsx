import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { DemoNotice } from "@/components/demo-notice";
import { StoryCard } from "@/components/story-card";
import { categories, demoStories, type Story } from "@/lib/content";
import { getPublishedStories } from "@/lib/db/published-content";

export default function Home() {
  return (
    <Suspense fallback={<HomeContent stories={demoStories} liveMode={false} />}>
      <LiveHomeContent />
    </Suspense>
  );
}

async function LiveHomeContent() {
  await connection();

  let liveStories: Story[] = [];
  try {
    liveStories = await getPublishedStories(24);
  } catch (error) {
    console.error("Could not load published stories:", error);
  }

  const stories = liveStories.length > 0 ? liveStories : demoStories;
  const liveMode = liveStories.length > 0;
  return <HomeContent stories={stories} liveMode={liveMode} />;
}

function HomeContent({
  stories,
  liveMode,
}: {
  stories: Story[];
  liveMode: boolean;
}) {
  const [hero, ...remainingStories] = stories;
  const latestStories = remainingStories.slice(0, 4);

  return (
    <main id="main-content" className="home-main">
      <div className="page-width">
        <DemoNotice live={liveMode} />

        <div className="breaking-strip" role="note">
          <strong>BREAKING</strong>
          <span>
            {liveMode
              ? "Live ingestion is active. Updates are grouped and source-linked."
              : "No live stories have been published yet. This ticker is inactive while stories await editorial review."}
          </span>
          <span className="visually-hidden">Ticker paused.</span>
        </div>

        {hero && (
          <section className="hero-grid" aria-labelledby="top-story-heading">
            <article className="hero-story">
              <div className="hero-story__content">
                <div className="story-meta">
                  <span className={hero.demo ? "label-chip label-chip--demo" : "label-chip"}>
                    {hero.demo ? "DEMO" : hero.label}
                  </span>
                  <span>{hero.category}</span>
                </div>
                <h1 id="top-story-heading">{hero.title}</h1>
                <p>{hero.summary}</p>
                <Link className="text-link" href={`/story/${hero.slug}`}>
                  {hero.demo ? "Explore this demo layout" : "Read the source report"}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="hero-art" role="img" aria-label="Abstract technology illustration placeholder">
                <span>ILLUSTRATIVE PLACEHOLDER</span>
              </div>
            </article>
            <aside className="coverage-panel" aria-labelledby="coverage-heading">
              <p className="eyebrow">TRANSPARENCY</p>
              <h3 id="coverage-heading">How outlets are covering it</h3>
              <p>
                Multi-source comparisons will appear when verified reports are
                available.
              </p>
              <div className="coverage-empty">
                {liveMode
                  ? "Coverage comparisons will be expanded as more outlet reports are ingested."
                  : "No publisher reports are connected in this demo. We do not invent source links or coverage counts."}
              </div>
            </aside>
          </section>
        )}

        <section className="top-stories" aria-labelledby="top-stories-heading">
          <div className="section-heading">
            <h2 id="top-stories-heading">Top stories</h2>
            <span className="quiet-note">
              {liveMode ? "Published source reports" : "Illustrative demo cards"}
            </span>
          </div>
          <div className="story-grid">
            {remainingStories.slice(0, 3).map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>

        <div className="home-columns">
          <section aria-labelledby="latest-heading">
            <div className="section-heading">
              <h2 id="latest-heading">Latest</h2>
              <span className="quiet-note">
                {liveMode ? "Recently published" : "Awaiting editorial review"}
              </span>
            </div>
            <div className="latest-list">
              {latestStories.map((story) => (
                <StoryCard key={story.id} story={story} variant="compact" />
              ))}
            </div>
          </section>
          <aside className="spotlight-panel">
            <p className="eyebrow">RESEARCH SPOTLIGHT</p>
            <h3>Primary research, explained clearly</h3>
            <p>
              This area will link to papers and peer-reviewed work with clear
              caveats. No research has been added to the demo.
            </p>
            <Link className="text-link" href="/category/ai">
              Explore AI coverage <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </div>

        <section className="topic-sections" aria-labelledby="topics-heading">
          <div className="section-heading">
            <h2 id="topics-heading">Explore by topic</h2>
            <Link href="/sources">See source policy</Link>
          </div>
          {categories.map((category) => {
            const story = demoStories.find((item) => item.category === category.name);
            return (
              <div className="topic-row" key={category.slug}>
                <h3>
                  <Link href={`/category/${category.slug}`}>{category.name}</Link>
                </h3>
                <div className="topic-row__links">
                  {story ? (
                    <Link href={`/story/${story.slug}`}>
                      {story.title}
                      <span>DEMO · no publisher or publication time</span>
                    </Link>
                  ) : (
                    <span className="quiet-note">
                      No verified stories in this demo category.
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        <section className="explore-grid" aria-label="More coverage features">
          <div className="spotlight-panel">
            <p className="eyebrow">TRENDING TOPICS</p>
            <h3>What readers are following</h3>
            <p>Trending data will appear only after a live, privacy-respecting source is configured.</p>
            <div className="tag-list">
              <Link href="/category/ai">AI & Machine Learning</Link>
              <Link href="/category/cybersecurity">Cybersecurity</Link>
              <Link href="/category/policy">Policy</Link>
            </div>
          </div>
          <div className="spotlight-panel">
            <p className="eyebrow">AI TOOLS & LAUNCHES</p>
            <h3>Announcements, with context</h3>
            <p>
              Product announcements will be labeled and linked to their
              original publisher; this demo contains none.
            </p>
          </div>
        </section>

        <section className="newsletter-panel" id="newsletter">
          <div>
            <h2>A considered briefing, not a firehose.</h2>
            <p>Newsletter delivery is not configured in this demo.</p>
          </div>
          <Link className="button" href="/about#newsletter">
            About the newsletter
          </Link>
        </section>
      </div>
    </main>
  );
}
