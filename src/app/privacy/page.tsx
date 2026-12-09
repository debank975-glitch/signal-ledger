import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy & cookies",
  description: "Privacy information for Signal Ledger.",
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <header className="page-heading">
          <div className="breadcrumb">Privacy & cookies</div>
          <h1>Your privacy</h1>
          <p>This site does not use advertising or third-party analytics.</p>
        </header>
        <div className="info-content">
          <h2>Local preferences</h2>
          <p>
            Theme selection and saved story IDs are stored in browser
            local storage. They are not sent to a server. Clearing site data
            removes them.
          </p>
          <h2>Editorial account</h2>
          <p>
            Editorial sign-in is restricted to the configured account and is
            handled by Supabase Auth. The editor session uses a secure,
            HTTP-only cookie in production. Public account registration is not
            available.
          </p>
          <h2>Subscriptions and analytics</h2>
          <p>
            Newsletter signup, push notifications, and analytics are not
            enabled. The site does not collect email addresses from readers.
          </p>
          <h2>Cookies</h2>
          <p>
            The site does not set advertising or analytics cookies. Supabase
            processes editorial authentication and database requests. Hosting
            providers may process standard request data under their own privacy
            policies.
          </p>
        </div>
      </div>
    </main>
  );
}
