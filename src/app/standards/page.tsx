import type { Metadata } from "next";
import Link from "next/link";
import { DemoNotice } from "@/components/demo-notice";

export const metadata: Metadata = {
  title: "Editorial standards",
  description: "Signal Ledger's sourcing, verification, and labeling standards.",
};

export default function StandardsPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Editorial standards</div>
          <h1>How we report and label stories</h1>
          <p>Trust is earned through transparent sourcing and clear corrections.</p>
        </header>
        <div className="info-content">
          <h2>Verification and sourcing</h2>
          <p>
            We ingest only approved feeds and link each item to its original
            publisher. Primary documents and original reporting take
            precedence when available. A feed headline is not treated as
            independent confirmation of every claim in the linked article.
          </p>
          <h2>Summaries and attribution</h2>
          <p>
            Summaries must use original wording, stay within the provided
            source material, and link back to the reporting they describe.
            AI-assisted summaries must be labeled. Items without enough
            supporting material are held for review rather than guessed at.
          </p>
          <h2>Labels and neutrality</h2>
          <p>
            BREAKING, ANALYSIS, OPINION, RESEARCH, PRESS RELEASE, and EXPLAINER
            describe the type of item. We avoid sensational language and
            distinguish verified information from uncertainty.
          </p>
          <h2>Publisher rights</h2>
          <p>
            Original reporting belongs to its publisher. Signal Ledger
            aggregates limited metadata, summarizes where appropriate, and
            links readers to the source; it does not republish full articles.
          </p>
          <h2 id="terms">Terms of use</h2>
          <p>
            This demo is provided for evaluation only. Its placeholder stories
            are not factual reporting and must not be cited as news.
          </p>
          <p><Link href="/corrections">Corrections and updates policy</Link></p>
        </div>
      </div>
    </main>
  );
}
