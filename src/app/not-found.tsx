import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <header className="page-heading">
          <div className="breadcrumb">404 · Page not found</div>
          <h1>This page is not here.</h1>
          <p>The address may be incorrect, or the page may have moved.</p>
          <Link className="text-link" href="/">Return to Signal Ledger →</Link>
        </header>
      </div>
    </main>
  );
}
