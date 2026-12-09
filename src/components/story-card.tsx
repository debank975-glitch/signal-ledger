import Link from "next/link";
import { formatLocalTime, type Story } from "@/lib/content";
import { BookmarkButton } from "@/components/bookmark-button";

export function StoryCard({
  story,
  variant = "standard",
}: {
  story: Story;
  variant?: "standard" | "compact";
}) {
  return (
    <article className={`story-card story-card--${variant}`}>
      <div className="story-card__art" aria-hidden="true">
        <span className="art-mark">SL</span>
      </div>
      <div className="story-card__body">
        <div className="story-meta">
          <span className={story.demo ? "label-chip label-chip--demo" : "label-chip"}>
            {story.demo ? "DEMO" : story.label}
          </span>
          <span>{story.category}</span>
        </div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        {variant !== "compact" && <p>{story.summary}</p>}
        <div className="story-card__footer">
          <span>{story.sourceName ?? "Demo placeholder · no publisher"}</span>
          <span>
            <time>{formatLocalTime(story.publishedAt)}</time>
            {story.updatedAt && <> · Updated {formatLocalTime(story.updatedAt)}</>}
          </span>
        </div>
        <BookmarkButton storyId={story.id} />
      </div>
    </article>
  );
}
