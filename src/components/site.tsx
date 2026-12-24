import Link from "next/link";
import type { Locale, PackagePrice } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { headlineAmount, printedAs, termsLine, unsourcedLabel } from "@/lib/money";
import { sourceFor } from "@/lib/catalog";
import { SourceLink } from "./source-link";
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
          <p className="preview-only">{t.previewNote}</p>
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
      {t.source}: <SourceLink url={source.url} /> · {t.retrieved} {source.retrievedAt}
    </p>
  );
}


export function PriceBlock({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const t = copy(locale);
  const headline = headlineAmount(pkg);
  const flags = [
    pkg.provisional ? (locale === "zh" ? "暂定" : "provisional") : "",
    pkg.secondary ? (locale === "zh" ? "二手指南" : "secondary guide") : "",
    pkg.brochureYear ? `${locale === "zh" ? "手册年份" : "brochure"} ${pkg.brochureYear}` : "",
    pkg.currencyPrinted === false ? (locale === "zh" ? "页面未印货币符号" : "currency not printed") : "",
  ].filter(Boolean);
  const printed = printedAs(pkg);
  if (!headline) {
    return (
      <div className="price-block">
        <p className="price">
          <strong className={printed ? "price-text" : undefined}>{printed ?? unsourcedLabel(locale)}</strong>
          {flags.length ? <em>{flags.join(" · ")}</em> : null}
        </p>
        {showTaxNote(pkg.taxNote) ? <p className="note">{taxNoteText(pkg.taxNote, locale)}</p> : null}
        <Citation pkg={pkg} locale={locale} />
      </div>
    );
  }
  return (
    <div className="price-block">
      <p className="price">
        {pkg.fromPrice ? <span className="from">{t.from}</span> : null}
        <strong>{headline}</strong>
        <em>
          {termsLine(pkg, locale)}
          {pkg.paxPerTable ? ` · ${t.tablesOf}` : ""}
          {flags.length ? ` · ${flags.join(" · ")}` : ""}
        </em>
        {pkg.stale ? <span className="stale">{t.stale}</span> : null}
      </p>
      {printed ? (
        <p className="printed">
          {locale === "zh" ? "原文：" : "Printed: "}
          <q>{printed}</q>
        </p>
      ) : null}
      {showTaxNote(pkg.taxNote) ? <p className="note">{taxNoteText(pkg.taxNote, locale)}</p> : null}
      <Citation pkg={pkg} locale={locale} />
    </div>
  );
}

// The pipeline's own "published as 'NETT'" note repeats the terms line and the printed text.
function showTaxNote(note?: string | null) {
  return Boolean(note) && !/published as\s+['"]|suffix published/i.test(note ?? "");
}

function taxNoteText(note: string | null | undefined, locale: Locale) {
  if (!note) return "";
  if (/^not stated$/i.test(note.trim()) || /what it adds is not stated/i.test(note)) {
    return locale === "zh" ? "销售与服务税未注明" : "SST not stated";
  }
  return note;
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

export function CreditLine({ locale, subject }: { locale: Locale; subject?: string }) {
  const who = subject || (locale === "zh" ? "本页" : "this page");
  return (
    <p className="credit-line">
      {locale === "zh"
        ? `${who} 的气氛照片来自公开授权图库，不是 ${who} 的实拍。作者与许可证见照片致谢。`
        : `The atmosphere photograph on the ${who} page is openly licensed stock, not a picture of ${who}. Authors and licences are on the credits page.`}
    </p>
  );
}
