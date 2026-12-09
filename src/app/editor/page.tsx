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
  title: "Admin dashboard",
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
          <p className="eyebrow">PULSE NEWS · ADMIN</p>
          <h1>Publish and manage stories</h1>
          <p>Signed in as {editor.email}. Feed items are not published until reviewed here.</p>
        </div>
        <form action={signOut}>
          <button className="editor-secondary-button" type="submit">Sign out</button>
        </form>
      </header>

      <p className="editor-policy">
        For each story, check the publisher links, edit the headline and summary,
        choose the summary attribution, category, and label, then click
        <strong> Publish story</strong>. Published stories appear on the public site.
      </p>
      {message && <p className="editor-alert" role="status">{message}</p>}

      <nav className="editor-tabs" aria-label="Admin sections">
        <a className="editor-tab editor-tab--active" href="#publish" aria-current="page">
          Publish <span className="editor-tab-count">{stories.length}</span>
        </a>
        <a className="editor-tab" href="#hidden-stories-heading">
          Hidden <span className="editor-tab-count">{hiddenStories.length}</span>
        </a>
      </nav>

      <div className="section-heading" id="publish">
        <h2>Stories to review</h2>
        <span className="quiet-note">{stories.length} items shown · maximum 100</span>
      </div>

      {stories.length === 0 ? (
        <div className="editor-empty-state">
          <h3>No stories ready to publish</h3>
          <p>
            New articles arrive from approved feeds and appear here for review.
            There are no publish buttons until a story is waiting in this queue.
          </p>
        </div>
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
                  <p className="eyebrow">Pending review · Publisher links</p>
                  <h2>{story.display_title}</h2>
                  <p>Open and check the original article before publishing.</p>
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
                  <h3>Publication details</h3>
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
                    <button className="editor-publish-button" type="submit">
                      Publish this story on Pulse News
                    </button>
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
