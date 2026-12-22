import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { serif, sans } from "@/lib/fonts";

// Unmatched URLs outside /en and /zh (the root layout lives under [locale]).
export const metadata: Metadata = {
  title: "Page not found · WedBasket",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <header className="site-header">
          <Link className="brand" href="/en">
            <span className="wordmark">
              <strong>
                <em>Wed</em>Basket
              </strong>
              <small>Published prices</small>
            </span>
          </Link>
        </header>
        <main id="main" className="wrap page-hero empty-state">
          <p className="kicker">404</p>
          <h1>This page is not on the record</h1>
          <p className="lede-muted">The link may be old. Every venue with a published price is in the banquet list.</p>
          <p className="inline-actions">
            <Link className="btn seal" href="/en/banquets">
              Chinese wedding banquets
            </Link>
            <Link className="btn line" href="/zh/banquets" lang="zh-Hans">
              中文
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
