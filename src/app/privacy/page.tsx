import type { Metadata } from "next";
import { DemoNotice } from "@/components/demo-notice";

export const metadata: Metadata = {
  title: "Privacy & cookies",
  description: "Privacy information for Signal Ledger.",
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Privacy & cookies</div>
          <h1>Your privacy</h1>
          <p>This demo does not include third-party analytics or advertising.</p>
        </header>
        <div className="info-content">
          <h2>Local preferences</h2>
          <p>
            Theme selection and saved demo stories are stored in browser
            local storage. They are not sent to a server. Clearing site data
            removes them.
          </p>
          <h2>Subscriptions and analytics</h2>
          <p>
            Newsletter signup, account registration, push notifications, and
            analytics are not enabled in this demo. No email address is
            collected through the site.
          </p>
          <h2>Cookies</h2>
          <p>
            The demo does not set advertising or analytics cookies. Hosting
            infrastructure may process standard request data; production
            deployment should publish the provider-specific retention details
            before launch.
          </p>
        </div>
      </div>
    </main>
  );
}
