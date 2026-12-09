import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  hideStory,
  publishStory,
  restoreStory,
  signOut,
} from "@/app/editor/actions";
import { categories } from "@/lib/content";
import { getEditorSession } from "@/lib/editorial/auth";
import {
  getHiddenStories,
  getPendingStories,
} from "@/lib/editorial/data";

export const metadata: Metadata = {
  title: "Editorial desk",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ error?: string; notice?: string }>;
};

export default function EditorPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<main className="editor-page page-width">Loading editorial desk…</main>}>
      <EditorPanel searchParams={searchParams} />
    </Suspense>
  );
}

async function EditorPanel({ searchParams }: Props) {
  const editor = await getEditorSession();
  if (!editor) redirect("/editor/login");

  const [{ error, notice }, stories, hiddenStories] = await Promise.all([
    searchParams,
    getPendingStories(),
    getHiddenStories(),
  ]);
  const message =
    error === "invalid-fields"
      ? "Complete every field with a valid title, summary, category, label, and summary attribution."
      : error === "publish-failed"
        ? "Could not publish this story. Confirm the editorial migration is applied and retry."
        : error === "hide-failed"
          ? "Could not hide this story. Confirm the editorial migration is applied and retry."
          : error === "restore-failed"
            ? "Could not restore this story. Confirm the editorial migration is applied and retry."
          : error
            ? "That review request was invalid."
            : notice === "published"
              ? "Story published and added to the public site."
              : notice === "hidden"
                ? "Story hidden from the review queue."
                  : notice === "restored"
                    ? "Story restored to the review queue."
                    : null;

  return (
    <main id="main-content" className="editor-page page-width">
      <header className="editor-header">
        <div>
          <p className="eyebrow">SIGNAL LEDGER · EDITORIAL</p>
          <h1>Review incoming stories</h1>
          <p>Signed in as {editor.email}. Feed items are not published until reviewed here.</p>
        </div>
        <form action={signOut}>
          <button className="editor-secondary-button" type="submit">Sign out</button>
        </form>
      </header>

      <p className="editor-policy">
        Review the source article, write or verify the summary, choose an accurate
        category and label, then publish. Only the headline, your summary, and
        source attribution appear on Signal Ledger.
      </p>
      {message && <p className="editor-alert" role="status">{message}</p>}

      <div className="section-heading">
        <h2>Pending review</h2>
        <span className="quiet-note">{stories.length} items shown · maximum 100</span>
      </div>

      {stories.length === 0 ? (
        <p className="empty-state">No stories are waiting for review.</p>
      ) : (
        <div className="editor-story-list">
          {stories.map((story) => {
            const categoryValue = categories.some(
              (category) => category.name === story.category,
            )
              ? story.category
              : "";
            const publishAction = publishStory.bind(null, story.id);
            const hideAction = hideStory.bind(null, story.id);

            return (
              <article className="editor-story" key={story.id}>
                <header>
                  <p className="eyebrow">Pending review</p>
                  <h2>{story.display_title}</h2>
                  <ul className="editor-source-list">
                    {story.source_articles.map((article) => (
                      <li key={article.canonical_url}>
                        <strong>{article.sources?.name ?? "Publisher"}</strong>
                        {" · "}
                        <Link href={article.canonical_url} target="_blank" rel="noreferrer">
                          {article.title}
                        </Link>
                        {article.author && <> · By {article.author}</>}
                      </li>
                    ))}
                  </ul>
                  <p className="quiet-note">
                    Collected {new Date(story.created_at).toLocaleString()}
                  </p>
                </header>

                <form action={publishAction} className="editor-form editor-story-form">
                  <label>
                    Headline
                    <input
                      name="title"
                      defaultValue={story.display_title}
                      maxLength={240}
                      required
                    />
                  </label>
                  <label>
                    Editorial summary
                    <textarea
                      name="summary"
                      defaultValue={story.summary ?? ""}
                      maxLength={600}
                      rows={4}
                      required
                    />
                  </label>
                  <label>
                    Summary attribution
                    <select name="summaryStatus" defaultValue="" required>
                      <option value="" disabled>Choose one</option>
                      <option value="human">Written by editor</option>
                      <option value="ai-assisted">AI-assisted, editor reviewed</option>
                    </select>
                  </label>
                  <label>
                    Category
                    <select name="category" defaultValue={categoryValue} required>
                      <option value="" disabled>Choose a category</option>
                      {categories.map((category) => (
                        <option key={category.slug} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Editorial label
                    <select name="label" defaultValue="" required>
                      <option value="" disabled>Choose a label</option>
                      {["BREAKING", "ANALYSIS", "OPINION", "RESEARCH", "PRESS RELEASE", "EXPLAINER"].map((label) => (
                        <option key={label} value={label}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <div className="editor-actions">
                    <button type="submit">Publish story</button>
                    <button
                      className="editor-secondary-button"
                      type="submit"
                      formAction={hideAction}
                    >
                      Hide from review
                    </button>
                  </div>
                </form>
              </article>
            );
          })}
        </div>
      )}

      <section className="editor-hidden-section" aria-labelledby="hidden-stories-heading">
        <div className="section-heading">
          <h2 id="hidden-stories-heading">Hidden items</h2>
          <span className="quiet-note">{hiddenStories.length} items shown</span>
        </div>
        {hiddenStories.length === 0 ? (
          <p className="empty-state">No stories are hidden.</p>
        ) : (
          <ul className="editor-hidden-list">
            {hiddenStories.map((story) => (
              <li key={story.id}>
                <div>
                  <strong>{story.display_title}</strong>
                  <p>{story.source_articles[0]?.sources?.name ?? "Unknown source"}</p>
                </div>
                <form action={restoreStory.bind(null, story.id)}>
                  <button className="editor-secondary-button" type="submit">
                    Restore to review
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
