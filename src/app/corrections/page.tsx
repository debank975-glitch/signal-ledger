import type { Metadata } from "next";
import Link from "next/link";
import { DemoNotice } from "@/components/demo-notice";

export const metadata: Metadata = {
  title: "Corrections & updates",
  description: "Signal Ledger's corrections and updates policy.",
};

export default function CorrectionsPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Corrections & updates</div>
          <h1>When we get something wrong</h1>
          <p>We make meaningful corrections promptly and explain what changed.</p>
        </header>
        <div className="info-content">
          <h2>Our policy</h2>
          <p>
            We review error reports, verify the concern against the cited
            source or primary material, and correct material errors with a
            visible note explaining the change. Updates that add new
            information are labeled separately from corrections.
          </p>
          <h2>How to report an error</h2>
          <p>
            Use the <Link href="/contact">contact and error-reporting page</Link>.
            Include the story link, the passage in question, and a supporting
            source if available. The reporting service must be configured
            before submissions can be delivered.
          </p>
        </div>
      </div>
    </main>
  );
}
