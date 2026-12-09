import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "About Signal Ledger and its editorial mission.",
};

export default function AboutPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <header className="page-heading">
          <div className="breadcrumb">About</div>
          <h1>Technology, verified.</h1>
          <p>
            Signal Ledger is designed to make important technology coverage
            easier to find, understand, and trace back to its original source.
          </p>
        </header>
        <div className="info-content">
          <h2>Our promise</h2>
          <p>
            We link to publishers, identify who reported a story, label
            analysis and opinion, and correct errors visibly. We do not present
            a generated summary as original reporting.
          </p>
          <h2>Live publishing</h2>
          <p>
            News items are collected from approved publisher feeds and held for
            editorial review. Only an editor-written or editor-reviewed summary,
            a clear label, and a direct link to the original publisher are
            published. Illustrative DEMO cards are not current news.
          </p>
          <h2 id="newsletter">Newsletter</h2>
          <p>
            Email delivery is not enabled. We do not collect email addresses
            through this site.
          </p>
          <p><Link href="/standards">Read our editorial standards</Link></p>
        </div>
      </div>
    </main>
  );
}
