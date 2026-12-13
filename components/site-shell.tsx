import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/site";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <header className="site-nav">
        <a className="site-brand" href="/">
          <img src="/brand/logo.png" alt="" width={36} height={36} />
          LearnFlow
        </a>
        <nav>
          <a href="/#how">How it works</a>
          <a href="/#results">Results</a>
          <a href="/pricing">Pricing</a>
          <a href="/studio">Sign in</a>
        </nav>
        <a className="site-nav-cta" href="/studio">Open the studio</a>
      </header>
      <main id="top">{children}</main>
      <footer className="site-foot">
        <img src="/brand/icon.jpg" alt="" width={40} height={40} />
        <div>
          <strong>LearnFlow</strong>
          <p>Short lessons and a results page for each link. Operated by LetsMotion.</p>
        </div>
        <nav className="site-foot-links" aria-label="Site">
          <a href="/pricing">Pricing</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </nav>
      </footer>
    </div>
  );
}
