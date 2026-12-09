import type { Metadata } from "next";
import { DemoNotice } from "@/components/demo-notice";

export const metadata: Metadata = {
  title: "Contact & submit a tip",
  description: "Contact Signal Ledger or report a story error.",
};

export default function ContactPage() {
  const editorialEmail = process.env.EDITORIAL_CONTACT_EMAIL;

  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Contact & submit a tip</div>
          <h1>Help us get it right</h1>
          <p>Send a correction, suggest a source, or share a news tip.</p>
        </header>
        <div className="info-content">
          <h2>Report an error or send a tip</h2>
          {editorialEmail ? (
            <p>
              Email the editorial team at{" "}
              <a href={`mailto:${editorialEmail}`}>{editorialEmail}</a>. Include
              the story link and any supporting material.
            </p>
          ) : (
            <p>
              The contact address is not configured yet, so this demo cannot
              deliver submissions. Set <code>EDITORIAL_CONTACT_EMAIL</code> in
              the deployment environment before launch.
            </p>
          )}
          <p>
            Please do not send passwords, confidential personal information,
            or material you are not authorized to share.
          </p>
        </div>
      </div>
    </main>
  );
}
