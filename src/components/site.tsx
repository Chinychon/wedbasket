import Link from "next/link";
import type { Locale, PackagePrice } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { basisLabel, money, unitLabel } from "@/lib/money";
import { areaName } from "@/lib/areas";

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 26h32M18 26c1 14 6 20 14 20s13-6 14-20" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M24 32h16M27 37h10" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Wordmark({ locale }: { locale: Locale }) {
  if (locale === "zh") {
    return (
      <span className="wordmark">
        <span className="zh-name">
          婚篮<sup>建议</sup>
        </span>
        <small>WedBasket</small>
      </span>
    );
  }
  return (
    <span className="wordmark">
      <strong>
        <em>Wed</em>Basket
      </strong>
      <small>Published prices</small>
    </span>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = copy(locale);
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <Wordmark locale={locale} />
          <p>{t.footerNote}</p>
        </div>
        <div className="suggest">
          <p className="kicker">{t.suggestTitle}</p>
          <p>{t.suggestBody}</p>
        </div>
        <div>
          <p>Unsplash License</p>
          <p>
            <a href="https://images.unsplash.com/photo-1519167758481-83f550bb49b3">Ballroom</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1519741497674-611481863552">Couple</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1594552072238-b8a33785b261">Gown</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1438032005730-c779502df39b">Church</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1520854221256-17451cc331bf">Hands</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PriceBlock({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const t = copy(locale);
  if (pkg.amount == null) return <p className="price"><strong>{t.onRequest}</strong></p>;
  return (
    <p className="price">
      {pkg.fromPrice ? <span className="kicker">{t.from}</span> : null}
      <strong>{money(pkg.amount)}</strong>
      <em>
        {basisLabel(pkg.basis, locale)} · {unitLabel(pkg.unit, locale)}
        {pkg.paxPerTable ? ` · ${t.tablesOf}` : ""}
      </em>
      {pkg.stale ? <span className="stale">{t.stale}</span> : null}
    </p>
  );
}

export function VendorCard({
  locale,
  name,
  area,
  pkg,
  href,
}: {
  locale: Locale;
  name: string;
  area: string;
  pkg: PackagePrice | null;
  href: string;
}) {
  const t = copy(locale);
  return (
    <Link className="vendor-card rise" href={href}>
      <header>
        <h2>{name}</h2>
        <span className="meta">{areaName(area, locale)}</span>
      </header>
      {pkg ? <PriceBlock pkg={pkg} locale={locale} /> : <p className="price"><strong>{t.onRequest}</strong></p>}
      {pkg?.minTables ? <p className="meta">{t.minTables}: {pkg.minTables}</p> : null}
    </Link>
  );
}
