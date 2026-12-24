import Link from "next/link";
import { areaName } from "@/lib/areas";
import { catalog, packagesFor } from "@/lib/catalog";
import { guideQuestions, questionsToAsk, readingGuide, sourceFacts } from "@/lib/source-facts";
import { basisLabel, headlineAmount, money, unitLabel } from "@/lib/money";
import type { Locale, PackagePrice, Vendor } from "@/lib/types";
import { packageContext, venueContext, type Figure, type Peer, type Standing } from "@/lib/venue-context";

/** RM with sen where a division leaves sen: RM 149.80. */
function sen(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded)
    ? money(rounded)
    : `RM ${rounded.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function vendorName(slug: string): string {
  return catalog().vendors.find((item) => item.slug === slug)?.name ?? slug;
}

function lineName(pkg: { name: string; nameZh?: string; secondary?: boolean }, locale: Locale): string {
  if (locale === "zh" && pkg.nameZh) return pkg.nameZh;
  if (locale === "zh" && pkg.secondary) return "各款菜单的公开价格区间";
  return pkg.name;
}

function figureText(figure: Figure | null, locale: Locale): string {
  if (!figure) return locale === "zh" ? "没有每席价格" : "no per-table price on file";
  const lapsed = figure.stale ? (locale === "zh" ? "，已过印刷日期" : ", past its printed date") : "";
  const amount = figure.high != null ? `${money(figure.low)}–${money(figure.high).replace(/^RM\s?/, "")}` : money(figure.low);
  if (figure.secondary) return `${amount}${locale === "zh" ? "，指南区间" : ", guide range"}${lapsed}`;
  return `${amount} ${basisLabel(figure.basis, locale)}${locale === "zh" ? "，场地价目" : ", own sheet"}${lapsed}`;
}

/** "RM 190 above this page’s starting figure" or the Chinese equivalent. */
function diffText(other: number | null | undefined, target: number | null | undefined, locale: Locale): string {
  if (other == null || target == null) return "";
  const gap = other - target;
  if (locale === "zh") {
    if (gap === 0) return "起价与本页相同";
    return `起价比本页${gap > 0 ? "高" : "低"} ${money(Math.abs(gap))}`;
  }
  if (gap === 0) return "same start";
  return `${money(Math.abs(gap))} ${gap > 0 ? "higher" : "lower"}`;
}

function withDiff(diff: string, locale: Locale): string {
  if (!diff) return "";
  return locale === "zh" ? `（${diff}）` : ` (${diff})`;
}

function PeerList({
  peers,
  locale,
  target,
  basis,
  showArea = true,
}: {
  peers: Peer[];
  locale: Locale;
  target: number | null;
  basis?: string;
  showArea?: boolean;
}) {
  return (
    <ul>
      {peers.map(({ vendor, figure }) => (
        <li key={vendor.slug}>
          <Link href={`/${locale}/vendors/${vendor.slug}/`}>{vendor.name}</Link>
          {": "}
          {figureText(figure, locale)}
          {showArea ? (locale === "zh" ? `，${areaName(vendor.areaSlug, locale)}` : `, ${areaName(vendor.areaSlug, locale)}`) : ""}
          {withDiff(
            [
              diffText(figure?.low, target, locale),
              figure && basis && figure.basis !== basis ? (locale === "zh" ? "税项写法不同" : "different tax wording") : "",
            ]
              .filter(Boolean)
              .join(locale === "zh" ? "；" : "; "),
            locale,
          )}
        </li>
      ))}
    </ul>
  );
}

function standingText(standing: Standing, low: number, locale: Locale, selfInPool: boolean): string {
  const gap = low - standing.medianLow;
  if (locale === "zh") {
    const other = selfInPool ? "其他 " : " ";
    const pool = standing.pool === "guide" ? `${other}${standing.count} 个指南区间` : `${other}${standing.count} 家自己公布每席价格的场地`;
    const position = gap === 0 ? "正好等于" : `比${pool}起价的中位数${gap > 0 ? "高" : "低"} ${money(Math.abs(gap))}，那个中位数是`;
    const same = standing.same ? `，另有 ${standing.same} 个起价相同` : "";
    return gap === 0
      ? `本页起价 ${money(low)}，正好等于${pool}起价的中位数。其中 ${standing.lower} 个起价更低，${standing.higher} 个更高${same}。`
      : `本页起价 ${money(low)}，${position} ${money(standing.medianLow)}。其中 ${standing.lower} 个起价更低，${standing.higher} 个更高${same}。`;
  }
  const pool =
    standing.pool === "guide"
      ? `the ${standing.count}${selfInPool ? " other" : ""} guide ranges on file`
      : `the ${standing.count}${selfInPool ? " other" : ""} venues that publish their own per-table price`;
  const position = gap === 0 ? "matches" : `is ${money(Math.abs(gap))} ${gap > 0 ? "above" : "below"}`;
  const same = standing.same ? `; ${standing.same} ${standing.same === 1 ? "shares" : "share"} this starting figure` : "";
  const verb = (count: number) => (count === 1 ? "starts" : "start");
  return `${money(low)} ${position} the median start among ${pool} (${money(standing.medianLow)}). ${standing.lower} ${verb(standing.lower)} lower and ${standing.higher} ${verb(standing.higher)} higher${same}.`;
}

type BudgetRow = { tables: number; low: number; high: number | null };

function Budget({
  rows,
  basis,
  perGuest,
  secondary,
  locale,
}: {
  rows: BudgetRow[];
  basis: string;
  perGuest: { pax: number; low: number; high: number | null } | null;
  secondary: boolean;
  locale: Locale;
}) {
  if (!rows.length) {
    return (
      <section className="context-block">
        <h3>{locale === "zh" ? "按席数相乘的总额" : "The per-table figure, multiplied out"}</h3>
        <p>{locale === "zh" ? "席数：来源未写明。" : "Table count: Not stated in source."}</p>
      </section>
    );
  }
  const zh = locale === "zh";
  const who = secondary ? (zh ? "指南" : "The guide") : zh ? "价目" : "The sheet";
  return (
    <section className="context-block">
      <h3>{zh ? "按席数相乘的总额" : "The per-table figure, multiplied out"}</h3>
      <p className="note">
        {zh
          ? `以下只是算术：本页的每席价格乘以席数，得出的是参考总额，不是场地的报价。来源没有印出的费用不另外加上（税项写法：${basis}），开瓶费、布置和其他加项要另向对方确认。`
          : `Arithmetic only; unprinted charges are not added (tax wording: ${basis}).`}
      </p>
      <ul>
        {rows.map((row) => (
          <li key={row.tables}>
            {zh ? `${row.tables} 席：` : `${row.tables} tables: `}
            {money(row.low)}
            {row.high != null ? (zh ? ` 至 ${money(row.high)}` : ` to ${money(row.high)}`) : ""}
          </li>
        ))}
      </ul>
      {perGuest ? (
        <p>
          {zh
            ? `${who}按每席 ${perGuest.pax} 位计价，所以平均到每位客人是 ${sen(perGuest.low)}${perGuest.high != null ? ` 至 ${sen(perGuest.high)}` : ""}。`
            : `${who} prices a table for ${perGuest.pax} guests, so per guest that is ${sen(perGuest.low)}${perGuest.high != null ? ` to ${sen(perGuest.high)}` : ""}.`}
        </p>
      ) : null}
    </section>
  );
}

export function SourceFactsBlock({ facts, locale }: { facts: string[]; locale: Locale }) {
  if (!facts.length) return null;
  return (
    <section className="context-block">
      <h3>{locale === "zh" ? "来源印出了什么" : "What the source prints"}</h3>
      <ul>
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </section>
  );
}

export function VendorFacts({ vendor, locale }: { vendor: Vendor; locale: Locale }) {
  const facts = vendor.facts ?? [];
  if (!facts.length) return null;
  const zh = locale === "zh";
  const showcase = facts.some((fact) => fact.showcase);
  return (
    <section className="context-block">
      <h2>{zh ? "来源页面关于这家商家的内容" : "What the source page says about this vendor"}</h2>
      {showcase ? (
        <p className="note">
          {zh
            ? "标为展示会礼遇的项目，是为 2026 年 4 月 25 日和 26 日的万豪婚礼展示会列出的。页面没有说这些礼遇在展示会之后是否仍然有效。"
            : "Showcase perks were listed for Marriott’s wedding showcase on 25 and 26 April 2026. The page does not say whether they still apply."}
        </p>
      ) : null}
      <ul>
        {facts.map((fact) => (
          <li key={fact.quote}>{zh ? `${vendor.name}：${fact.zh}` : fact.en}</li>
        ))}
      </ul>
    </section>
  );
}

export function QuestionsBlock({ questions, locale }: { questions: string[]; locale: Locale }) {
  if (!questions.length) return null;
  return (
    <section className="context-block">
      <h3>{locale === "zh" ? "可以向对方问清楚的事" : "Worth asking before you book"}</h3>
      {locale === "zh" ? <p className="note">每一个问题都对应来源没有印出的一项。</p> : null}
      <ul>
        {questions.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
    </section>
  );
}

export function VenueContextSections({ vendor, locale }: { vendor: Vendor; locale: Locale }) {
  const zh = locale === "zh";
  const ctx = venueContext(vendor);
  const area = areaName(vendor.areaSlug, locale);
  const target = ctx.figure?.low ?? null;
  const own = packagesFor(vendor.slug).filter((pkg) => !pkg.secondary);
  return (
    <div className="context">
      {!vendor.secondary ? <SourceFactsBlock facts={sourceFacts(own, locale, vendor)} locale={locale} /> : null}
      {!vendor.secondary ? <p>{readingGuide(own, locale, vendor)}</p> : null}
      {ctx.figure && ctx.standings.length ? (
        <section className="context-block">
          <h3>{zh ? "这个价格在名单中的位置" : "How this price compares"}</h3>
          {ctx.standings.map((standing) => (
            <p key={standing.pool}>
              {standingText(standing, ctx.figure!.low, locale, (standing.pool === "guide") === Boolean(vendor.secondary))}
            </p>
          ))}
        </section>
      ) : null}
      {ctx.ownSheet.length ? (
        <section className="context-block">
          <h3>{zh ? "同名场地自己公布的价目" : "The same name, from its own price sheet"}</h3>
          <p className="note">
            {zh
              ? "下面的条目与本页同名，价格来自场地自己的价目。若分店相同，以场地价目为准。"
              : "These entries share this page’s name and carry prices from the venue’s own sheet. Where the outlet is the same, the venue’s sheet is the better guide."}
          </p>
          <PeerList peers={ctx.ownSheet} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.sameName.length ? (
        <section className="context-block">
          <h3>{zh ? "同名的其他条目" : "Other entries under the same name"}</h3>
          <PeerList peers={ctx.sameName} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.samePlace.map(({ place, peers }) => (
        <section className="context-block" key={place}>
          <h3>{zh ? `同样写在 ${place} 的场地` : `Also filed at ${place}`}</h3>
          <PeerList peers={peers} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ))}
      {ctx.nearest.length ? (
        <section className="context-block">
          <h3>{zh ? "起价最接近的场地" : "Closest starting prices on file"}</h3>
          {zh ? (
            <p className="note">按最低每席价格与本页的差额排列。指南区间横跨多款菜单，场地价目是单一配套；税项写法不同的价格也不能直接相比。</p>
          ) : null}
          <PeerList peers={ctx.nearest} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.sameSource.length ? (
        <section className="context-block">
          <h3>{zh ? "同一份来源里印了价格的场地" : "Priced venues on the same source page"}</h3>
          <PeerList peers={ctx.sameSource} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.kindPeers.length ? (
        <section className="context-block">
          <h3>{zh ? "同类商家最便宜的一条" : "The cheapest line at similar vendors"}</h3>
          {ctx.kindLow ? (
            <p>
              {zh
                ? `本页最便宜的一条是 ${ctx.kindLow.name}，${money(ctx.kindLow.low)}。另有 ${ctx.kindCount} 家同类商家收录了价格，其中 ${ctx.kindCheaper} 家的最低价更便宜，${ctx.kindCount - ctx.kindCheaper} 家不比它便宜；${ctx.kindPeers.length < ctx.kindCount ? "下面列出最低价与它最接近的几家" : "下面全部列出"}。`
                : `The cheapest line here is ${ctx.kindLow.name}, at ${money(ctx.kindLow.low)}. ${ctx.kindCount} other vendors of the same kind have prices on file, and ${ctx.kindCheaper} of them have a cheaper lowest line; ${ctx.kindPeers.length < ctx.kindCount ? "the closest are below" : "all are below"}.`}
            </p>
          ) : null}
          <ul>
            {ctx.kindPeers.map((item) => (
              <li key={item.vendor.slug}>
                <Link href={`/${locale}/vendors/${item.vendor.slug}/`}>{item.vendor.name}</Link>
                {": "}
                {locale === "zh" && item.name === "published price range (all menus)" ? "各款菜单的公开价格区间" : item.name}, {money(item.low)}
                {withDiff(diffText(item.low, ctx.kindLow?.low, locale), locale)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {ctx.tagPeers.length ? (
        <section className="context-block">
          <h3>{zh ? "其他商家同一类的条目" : "Lines of the same type at other vendors"}</h3>
          <ul>
            {ctx.tagPeers.map(({ pkg, tag }) => (
              <li key={pkg.id}>
                <Link href={`/${locale}/vendors/${pkg.vendorSlug}/`}>{vendorName(pkg.vendorSlug)}</Link>
                {" · "}
                {lineName(pkg, locale)}
                {": "}
                {packageLine(pkg, locale)}
                {` (${tag})`}
                {withDiff(diffText(lowOf(pkg), ctx.kindLow?.low, locale), locale)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {ctx.areaOwn.length ? (
        <section className="context-block">
          <h3>
            {ctx.areaFallback
              ? zh
                ? `${area}没有其他入档场地；以下是其他自己公布价目的酒店`
                : `No other venue is filed in ${area}; hotels elsewhere with their own price sheet`
              : zh
                ? `${area}自己公布价目的场地`
                : `Venues in ${area} with their own price sheet`}
          </h3>
          <PeerList peers={ctx.areaOwn} locale={locale} target={target} basis={ctx.figure?.basis} showArea={false} />
        </section>
      ) : null}
      {ctx.figure ? (
        <Budget
          rows={ctx.budget}
          basis={basisLabel(ctx.figure.basis, locale)}
          perGuest={ctx.perGuest}
          secondary={ctx.figure.secondary}
          locale={locale}
        />
      ) : null}
      {vendor.secondary ? (
        // The guide note already lists what the guide leaves out; ask about this venue's own range.
        <QuestionsBlock
          questions={packagesFor(vendor.slug).flatMap((pkg) => (pkg.secondary ? guideQuestions(vendor, pkg, locale) : []))}
          locale={locale}
        />
      ) : (
        <QuestionsBlock questions={questionsToAsk(own, locale, vendor)} locale={locale} />
      )}
    </div>
  );
}

function packageLine(pkg: PackagePrice, locale: Locale): string {
  const amount = headlineAmount(pkg) ?? pkg.priceAsPublished ?? (locale === "zh" ? "价格尚未找到出处" : "price not yet sourced");
  return `${pkg.fromPrice ? (locale === "zh" ? "起 " : "from ") : ""}${amount} ${unitLabel(pkg.unit, locale)} · ${basisLabel(pkg.basis, locale)}`;
}

function lowOf(pkg: PackagePrice): number | null {
  return pkg.amount ?? pkg.rangeLow ?? null;
}

export function PackageContextSections({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const zh = locale === "zh";
  const { vendor, siblings, elsewhere, budget, perGuest, target, sheetRank, indexRank } = packageContext(pkg);
  const unit = unitLabel(pkg.unit, locale);
  return (
    <div className="context">
      {target != null && (sheetRank || indexRank) ? (
        <section className="context-block">
          <h3>{zh ? "这个价格在名单中的位置" : "How this price compares"}</h3>
          {sheetRank && vendor ? (
            <p>
              {zh
                ? `${vendor.name} 有 ${sheetRank.count} 条按${unit}计价的价目，其中 ${sheetRank.cheaper} 条比这一条便宜，${sheetRank.dearer} 条比它贵。`
                : `${vendor.name} has ${sheetRank.count} lines priced ${unit}; ${sheetRank.cheaper} cost less than this one and ${sheetRank.dearer} cost more.`}
            </p>
          ) : null}
          {indexRank ? (
            <p>
              {zh
                ? `放到其他商家自己公布的 ${indexRank.count} 条${unit}价目里，${indexRank.cheaper} 条更便宜，${indexRank.dearer} 条更贵；这些价目从 ${money(indexRank.min)} 到 ${money(indexRank.max)}，中位数是 ${money(indexRank.median)}，${target === indexRank.median ? "与这一条相同" : `比这一条${indexRank.median > target ? "高" : "低"} ${money(Math.abs(indexRank.median - target))}`}。`
                : `Against ${indexRank.count} lines priced ${unit} on other vendors’ own sheets, ${indexRank.cheaper} cost less and ${indexRank.dearer} cost more. They run from ${money(indexRank.min)} to ${money(indexRank.max)}, with a median of ${money(indexRank.median)}, ${target === indexRank.median ? "the same as this line" : `${money(Math.abs(indexRank.median - target))} ${indexRank.median > target ? "above" : "below"} this one`}.`}
            </p>
          ) : null}
        </section>
      ) : null}
      <SourceFactsBlock facts={sourceFacts([pkg], locale)} locale={locale} />
      {vendor ? <p>{readingGuide([pkg], locale, vendor)}</p> : null}
      <QuestionsBlock questions={questionsToAsk([pkg], locale, vendor, { always: true })} locale={locale} />
      {siblings.length && vendor ? (
        <section className="context-block">
          <h3>{zh ? `${vendor.name} 的其他配套` : `Other lines on the ${vendor.name} sheet`}</h3>
          <ul>
            {siblings.map((item) => (
              <li key={item.id}>
                {item.id.startsWith("compiled-") ? (
                  lineName(item, locale)
                ) : (
                  <Link href={`/${locale}/packages/${item.id}/`}>{lineName(item, locale)}</Link>
                )}
                {": "}
                {packageLine(item, locale)}
                {withDiff(diffText(lowOf(item), target, locale), locale)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {elsewhere.length ? (
        <section className="context-block">
          <h3>{zh ? "其他场地价位最接近的配套" : "Closest prices for the same unit elsewhere"}</h3>
          <p className="note">
            {zh
              ? `只比较同一计价单位（${unitLabel(pkg.unit, locale)}）的配套，按与本页价格的差额排列。包含项目和税项各不相同，请点进去再比较。`
              : `Only lines priced the same way (${unitLabel(pkg.unit, locale)}) are compared, sorted by how far each is from this page’s price. Inclusions and tax wording differ, so open each one before comparing.`}
          </p>
          <ul>
            {elsewhere.map((item) => (
              <li key={item.id}>
                <Link href={`/${locale}/vendors/${item.vendorSlug}/`}>{vendorName(item.vendorSlug)}</Link>
                {" · "}
                {lineName(item, locale)}
                {": "}
                {packageLine(item, locale)}
                {withDiff(diffText(lowOf(item), target, locale), locale)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Budget
        rows={budget}
        basis={basisLabel(pkg.basis, locale)}
        perGuest={perGuest}
        secondary={Boolean(pkg.secondary)}
        locale={locale}
      />
    </div>
  );
}
