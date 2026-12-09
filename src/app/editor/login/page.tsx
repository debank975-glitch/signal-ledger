import type { Metadata } from "next";
import { Suspense } from "react";
import { signIn } from "@/app/editor/actions";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default function EditorLoginPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<main className="editor-page page-width">Loading sign-in…</main>}>
      <LoginPanel searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPanel({ searchParams }: Props) {
  const { error } = await searchParams;
  const message =
    error === "setup"
      ? "Editorial sign-in is not configured. Set SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY) and EDITORIAL_ADMIN_EMAILS in the server environment."
      : error === "unavailable"
        ? "The sign-in service is temporarily unavailable. Please try again."
        : error
          ? "Those sign-in details were not accepted."
          : null;

  return (
    <main id="main-content" className="editor-page page-width">
      <section className="editor-login">
        <p className="eyebrow">PULSE NEWS · ADMIN</p>
        <h1>Admin sign in</h1>
        <p>Only invited Pulse News administrators can access story publishing.</p>
        {message && <p className="editor-alert" role="alert">{message}</p>}
        <form action={signIn} className="editor-form">
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit">Sign in</button>
        </form>
      </section>
    </main>
  );
}
