import Link from "next/link";
import type { Locale, PackagePrice } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { basisLabel, money, unitLabel, unsourcedLabel } from "@/lib/money";
import { sourceFor } from "@/lib/catalog";
import { Wordmark } from "./brand";

export { Mark, Wordmark } from "./brand";

export function Footer({ locale }: { locale: Locale }) {
  const t = copy(locale);
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <Wordmark locale={locale} />
          <p>{t.footerNote}</p>
        </div>
        <div>
          <p>
            <Link href={`/${locale}/credits/`}>{t.credits}</Link>
          </p>
          <p>
            <Link href={`/${locale}/sources/`}>{t.sources}</Link>
          </p>
          <p>
            <Link href={`/${locale}/faq/`}>{t.faq}</Link>
          </p>
        </div>
        <div>
          <p>{t.previewNote}</p>
        </div>
      </div>
    </footer>
  );
}

export function Citation({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const t = copy(locale);
  const source = sourceFor(pkg);
  return (
    <p className="cite">
      {t.source}: {source.name}.{" "}
      <a className="source-link" href={source.url} rel="noreferrer">
        {source.url}
      </a>
      . {t.retrieved} {source.retrievedAt}.
    </p>
  );
}

export function PriceBlock({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const t = copy(locale);
  if (pkg.priceAsPublished) {
    return (
      <div className="price-block">
        <p className="price">
          <strong>{pkg.priceAsPublished}</strong>
          <em>
            {pkg.unitAsPublished || unitLabel(pkg.unit, locale)}
            {pkg.provisional ? (locale === "zh" ? " · 暂定" : " · provisional") : ""}
            {pkg.secondary ? (locale === "zh" ? " · 二手指南" : " · secondary guide") : ""}
            {pkg.brochureYear ? ` · ${locale === "zh" ? "手册年份" : "brochure"} ${pkg.brochureYear}` : ""}
            {pkg.currencyPrinted === false ? (locale === "zh" ? " · 页面未印货币符号" : " · currency not printed") : ""}
          </em>
        </p>
        {pkg.taxNote ? <p className="note">{pkg.taxNote}</p> : null}
        <Citation pkg={pkg} locale={locale} />
      </div>
    );
  }
  if (pkg.amount == null) {
    return (
      <div className="price-block">
        <p className="price">
          <strong>{unsourcedLabel(locale)}</strong>
        </p>
        <Citation pkg={pkg} locale={locale} />
      </div>
    );
  }
  return (
    <div className="price-block">
      <p className="price">
        {pkg.fromPrice ? <span className="from">{t.from}</span> : null}
        <strong>{money(pkg.amount)}</strong>
        <em>
          {basisLabel(pkg.basis, locale)} · {unitLabel(pkg.unit, locale)}
          {pkg.paxPerTable ? ` · ${t.tablesOf}` : ""}
        </em>
        {pkg.stale ? <span className="stale">{t.stale}</span> : null}
      </p>
      <Citation pkg={pkg} locale={locale} />
    </div>
  );
}

export function Essay({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="essay">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
    </div>
  );
}

export function CreditLine({ locale }: { locale: Locale }) {
  return (
    <p className="credit-line">
      {locale === "zh"
        ? "气氛照片来自公开授权图库，不是本页场地的实拍。作者与许可证见照片致谢。"
        : "Atmosphere photographs are openly licensed stock, not pictures of the venue on this page. Authors and licences are on the credits page."}
    </p>
  );
}
