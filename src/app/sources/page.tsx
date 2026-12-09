import type { Metadata } from "next";
import { DemoNotice } from "@/components/demo-notice";
import { approvedSources, sourceTiers } from "@/config/sources";

export const metadata: Metadata = {
  title: "Our sources",
  description: "How Signal Ledger approves and identifies sources.",
};

export default function SourcesPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Our sources</div>
          <h1>Sources we rely on</h1>
          <p>
            This list is the approved-source registry. A listing is not a
            claim that every statement from that publisher is independently
            verified.
          </p>
        </header>
        <div className="info-content">
          <p>
            Sixteen publisher feeds have returned valid RSS or Atom XML and
            are enabled for ingestion once Supabase and the protected cron
            secret are configured. The Guardian feed is currently blocked by
            HTTP 403 and remains off. Other entries have no verified endpoint.
          </p>
          {sourceTiers.map((tier) => (
            <section className="source-tier" key={tier.id} aria-labelledby={`tier-${tier.id}`}>
              <h2 id={`tier-${tier.id}`}>{tier.title}</h2>
              <ul className="source-registry">
                {approvedSources
                  .filter((source) => source.tier === tier.id)
                  .map((source) => (
                    <li key={source.slug}>
                      <div>
                        <strong>{source.name}</strong>
                        <span className="source-badge">{source.badge}</span>
                      </div>
                      {source.feedUrl ? (
                        <p>
                          <a href={source.feedUrl} rel="noreferrer">Feed endpoint</a>
                          <span>
                            {source.feedStatus === "ready" && source.ingestionEnabled
                              ? " · verified and enabled"
                              : source.feedStatus === "verified-pending-terms"
                                ? " · endpoint checked; terms review pending; ingestion off"
                                : " · ingestion off"}
                          </span>
                        </p>
                      ) : (
                        <p>
                          {source.feedStatus === "not-applicable"
                            ? "Context link only; not ingested."
                            : "No feed endpoint verified; ingestion off."}
                        </p>
                      )}
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <h2>How sources will be labeled</h2>
          <p>
            Each published item will show its original publisher, direct
            article link, publication and update times when supplied, and
            source badge. “Approved outlet” identifies the configured source
            list; it is not an endorsement of every claim. Other coverage
            will be identified separately.
          </p>
        </div>
      </div>
    </main>
  );
}
