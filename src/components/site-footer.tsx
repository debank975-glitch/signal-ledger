import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-grid">
        <div className="footer-brand">
          <Link className="wordmark wordmark--footer" href="/">
            <span className="wordmark__symbol" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>Pulse <b>News</b></span>
          </Link>
          <p>Technology, verified.</p>
          <p className="footer-note">Source-linked technology coverage.</p>
        </div>
        <div>
          <h2>About</h2>
          <Link href="/about">About Pulse News</Link>
          <Link href="/admin">Admin sign in</Link>
          <Link href="/saved">Saved stories</Link>
          <Link href="/sources">Our sources</Link>
          <Link href="/standards">Editorial standards</Link>
        </div>
        <div>
          <h2>Accountability</h2>
          <Link href="/corrections">Corrections & updates</Link>
          <Link href="/contact">Report an error</Link>
          <Link href="/contact">Contact & tips</Link>
        </div>
        <div>
          <h2>Policies</h2>
          <Link href="/privacy">Privacy & cookies</Link>
          <Link href="/standards#terms">Terms of use</Link>
          <a href="/rss.xml">RSS feed</a>
        </div>
      </div>
      <div className="page-width footer-bottom">
        <span>Pulse News</span>
        <span>All publisher reporting remains the property of its original source.</span>
      </div>
    </footer>
  );
}
