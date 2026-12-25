import Link from "next/link";
import { areaName } from "@/lib/areas";
import { catalog, packagesFor } from "@/lib/catalog";
import { guideQuestions, questionsToAsk, readingGuide, sourceFacts } from "@/lib/source-facts";
import { basisLabel, headlineAmount, money, unitLabel } from "@/lib/money";
import type { Locale, PackagePrice, Vendor } from "@/lib/types";
import { packageContext, venueContext, type Figure, type Peer, type Standing } from "@/lib/venue-context";
import { localize, tr } from "@/lib/localize";
import { lineName, RANGE_NAME } from "@/lib/line-name";

/** RM with sen where a division leaves sen: RM 149.80. */
function sen(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded)
    ? money(rounded)
    : `RM ${rounded.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** A note the Chinese page carries and the other languages do not. */
function zhOnly(locale: Locale, text: string) {
  return locale === "zh" ? <p className="note">{text}</p> : null;
}

function vendorName(slug: string): string {
  return catalog().vendors.find((item) => item.slug === slug)?.name ?? slug;
}


function figureText(figure: Figure | null, locale: Locale): string {
  if (!figure) return tr(locale, "no per-table price on file", "没有每席价格");
  const lapsed = figure.stale ? tr(locale, ", past its printed date", "，已过印刷日期") : "";
  const amount = figure.high != null ? `${money(figure.low)}–${money(figure.high).replace(/^RM\s?/, "")}` : money(figure.low);
  if (figure.secondary) return `${amount}${tr(locale, ", guide range", "，指南区间")}${lapsed}`;
  return `${amount} ${basisLabel(figure.basis, locale)}${tr(locale, ", own sheet", "，场地价目")}${lapsed}`;
}

/** "RM 190 above this page’s starting figure" or the Chinese equivalent. */
function diffText(other: number | null | undefined, target: number | null | undefined, locale: Locale): string {
  if (other == null || target == null) return "";
  const gap = other - target;
  if (gap === 0) return tr(locale, "same start", "起价与本页相同");
  const diff = money(Math.abs(gap));
  return gap > 0 ? tr(locale, "{diff} higher", "起价比本页高 {diff}", { diff }) : tr(locale, "{diff} lower", "起价比本页低 {diff}", { diff });
}

function withDiff(diff: string, locale: Locale): string {
  if (!diff) return "";
  return tr(locale, " ({diff})", "（{diff}）", { diff });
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
          {showArea ? (tr(locale, ", {area}", "，{area}", { area: areaName(vendor.areaSlug, locale) })) : ""}
          {withDiff(
            [
              diffText(figure?.low, target, locale),
              figure && basis && figure.basis !== basis ? tr(locale, "different tax wording", "税项写法不同") : "",
            ]
              .filter(Boolean)
              .join(tr(locale, "; ", "；")),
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
  const vars = {
    count: standing.count,
    low: money(low),
    gap: money(Math.abs(gap)),
    median: money(standing.medianLow),
    lower: standing.lower,
    higher: standing.higher,
    same: standing.same,
  };
  const pool =
    standing.pool === "guide"
      ? selfInPool
        ? tr(locale, "the {count} other guide ranges on file", "", vars)
        : tr(locale, "the {count} guide ranges on file", "", vars)
      : selfInPool
        ? tr(locale, "the {count} other venues that publish their own per-table price", "", vars)
        : tr(locale, "the {count} venues that publish their own per-table price", "", vars);
  const position =
    gap === 0
      ? tr(locale, "{low} matches the median start among {pool} ({median}).", "", { ...vars, pool })
      : gap > 0
        ? tr(locale, "{low} is {gap} above the median start among {pool} ({median}).", "", { ...vars, pool })
        : tr(locale, "{low} is {gap} below the median start among {pool} ({median}).", "", { ...vars, pool });
  // English agrees the verb with each count; a translation keeps one sentence per case.
  const counts = locale === "en"
    ? `${standing.lower} ${standing.lower === 1 ? "starts" : "start"} lower and ${standing.higher} ${standing.higher === 1 ? "starts" : "start"} higher`
    : tr(locale, "{lower} start lower and {higher} start higher", "", vars);
  const same = !standing.same
    ? ""
    : locale === "en"
      ? `; ${standing.same} ${standing.same === 1 ? "shares" : "share"} this starting figure`
      : tr(locale, "; {same} share this starting figure", "", vars);
  return `${position} ${counts}${same}.`;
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
        <h3>{tr(locale, "The per-table figure, multiplied out", "按席数相乘的总额")}</h3>
        <p>{tr(locale, "Table count: Not stated in source.", "席数：来源未写明。")}</p>
      </section>
    );
  }
  const who = secondary ? tr(locale, "The guide", "指南") : tr(locale, "The sheet", "价目");
  return (
    <section className="context-block">
      <h3>{tr(locale, "The per-table figure, multiplied out", "按席数相乘的总额")}</h3>
      <p className="note">
        {tr(locale, "Arithmetic only; unprinted charges are not added (tax wording: {basis}).", "以下只是算术：本页的每席价格乘以席数，得出的是参考总额，不是场地的报价。来源没有印出的费用不另外加上（税项写法：{basis}），开瓶费、布置和其他加项要另向对方确认。", { basis })}
      </p>
      <ul>
        {rows.map((row) => (
          <li key={row.tables}>
            {tr(locale, "{tables} tables: ", "{tables} 席：", { tables: row.tables })}
            {money(row.low)}
            {row.high != null ? (tr(locale, " to {high}", " 至 {high}", { high: money(row.high) })) : ""}
          </li>
        ))}
      </ul>
      {perGuest ? (
        <p>
          {perGuest.high != null
            ? tr(
                locale,
                "{who} prices a table for {pax} guests, so per guest that is {low} to {high}.",
                "{who}按每席 {pax} 位计价，所以平均到每位客人是 {low} 至 {high}。",
                { who, pax: perGuest.pax, low: sen(perGuest.low), high: sen(perGuest.high) },
              )
            : tr(
                locale,
                "{who} prices a table for {pax} guests, so per guest that is {low}.",
                "{who}按每席 {pax} 位计价，所以平均到每位客人是 {low}。",
                { who, pax: perGuest.pax, low: sen(perGuest.low) },
              )}
        </p>
      ) : null}
    </section>
  );
}

export function SourceFactsBlock({ facts, locale }: { facts: string[]; locale: Locale }) {
  if (!facts.length) return null;
  return (
    <section className="context-block">
      <h3>{tr(locale, "What the source prints", "来源印出了什么")}</h3>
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
  const showcase = facts.some((fact) => fact.showcase);
  return (
    <section className="context-block">
      <h2>{tr(locale, "What the source page says about this vendor", "来源页面关于这家商家的内容")}</h2>
      {showcase ? (
        <p className="note">
          {tr(locale, "Showcase perks were listed for Marriott’s wedding showcase on 25 and 26 April 2026. The page does not say whether they still apply.", "标为展示会礼遇的项目，是为 2026 年 4 月 25 日和 26 日的万豪婚礼展示会列出的。页面没有说这些礼遇在展示会之后是否仍然有效。")}
        </p>
      ) : null}
      <ul>
        {facts.map((fact) => (
          <li key={fact.quote}>{localize(locale, fact)}</li>
        ))}
      </ul>
    </section>
  );
}

export function QuestionsBlock({ questions, locale }: { questions: string[]; locale: Locale }) {
  if (!questions.length) return null;
  return (
    <section className="context-block">
      <h3>{tr(locale, "Worth asking before you book", "可以向对方问清楚的事")}</h3>
      {zhOnly(locale, "每一个问题都对应来源没有印出的一项。")}
      <ul>
        {questions.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
    </section>
  );
}

export function VenueContextSections({ vendor, locale }: { vendor: Vendor; locale: Locale }) {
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
          <h3>{tr(locale, "How this price compares", "这个价格在名单中的位置")}</h3>
          {ctx.standings.map((standing) => (
            <p key={standing.pool}>
              {standingText(standing, ctx.figure!.low, locale, (standing.pool === "guide") === Boolean(vendor.secondary))}
            </p>
          ))}
        </section>
      ) : null}
      {ctx.ownSheet.length ? (
        <section className="context-block">
          <h3>{tr(locale, "The same name, from its own price sheet", "同名场地自己公布的价目")}</h3>
          <p className="note">
            {tr(locale, "These entries share this page’s name and carry prices from the venue’s own sheet. Where the outlet is the same, the venue’s sheet is the better guide.", "下面的条目与本页同名，价格来自场地自己的价目。若分店相同，以场地价目为准。")}
          </p>
          <PeerList peers={ctx.ownSheet} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.sameName.length ? (
        <section className="context-block">
          <h3>{tr(locale, "Other entries under the same name", "同名的其他条目")}</h3>
          <PeerList peers={ctx.sameName} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.samePlace.map(({ place, peers }) => (
        <section className="context-block" key={place}>
          <h3>{tr(locale, "Also filed at {place}", "同样写在 {place} 的场地", { place })}</h3>
          <PeerList peers={peers} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ))}
      {ctx.nearest.length ? (
        <section className="context-block">
          <h3>{tr(locale, "Closest starting prices on file", "起价最接近的场地")}</h3>
          {zhOnly(locale, "按最低每席价格与本页的差额排列。指南区间横跨多款菜单，场地价目是单一配套；税项写法不同的价格也不能直接相比。")}
          <PeerList peers={ctx.nearest} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.sameSource.length ? (
        <section className="context-block">
          <h3>{tr(locale, "Priced venues on the same source page", "同一份来源里印了价格的场地")}</h3>
          <PeerList peers={ctx.sameSource} locale={locale} target={target} basis={ctx.figure?.basis} />
        </section>
      ) : null}
      {ctx.kindPeers.length ? (
        <section className="context-block">
          <h3>{tr(locale, "The cheapest line at similar vendors", "同类商家最便宜的一条")}</h3>
          {ctx.kindLow ? (
            <p>
              {tr(
                locale,
                "The cheapest line here is {name}, at {low}. {count} other vendors of the same kind have prices on file, and {cheaper} of them have a cheaper lowest line; {below}.",
                "本页最便宜的一条是 {name}，{low}。另有 {count} 家同类商家收录了价格，其中 {cheaper} 家的最低价更便宜，{notCheaper} 家不比它便宜；{below}。",
                {
                  name: ctx.kindLow.name,
                  low: money(ctx.kindLow.low),
                  count: ctx.kindCount,
                  cheaper: ctx.kindCheaper,
                  notCheaper: ctx.kindCount - ctx.kindCheaper,
                  below:
                    ctx.kindPeers.length < ctx.kindCount
                      ? tr(locale, "the closest are below", "下面列出最低价与它最接近的几家")
                      : tr(locale, "all are below", "下面全部列出"),
                },
              )}
            </p>
          ) : null}
          <ul>
            {ctx.kindPeers.map((item) => (
              <li key={item.vendor.slug}>
                <Link href={`/${locale}/vendors/${item.vendor.slug}/`}>{item.vendor.name}</Link>
                {": "}
                {lineName({ name: item.name, secondary: item.name === RANGE_NAME }, locale)}, {money(item.low)}
                {withDiff(diffText(item.low, ctx.kindLow?.low, locale), locale)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {ctx.tagPeers.length ? (
        <section className="context-block">
          <h3>{tr(locale, "Lines of the same type at other vendors", "其他商家同一类的条目")}</h3>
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
              ? tr(locale, "No other venue is filed in {area}; hotels elsewhere with their own price sheet", "{area}没有其他入档场地；以下是其他自己公布价目的酒店", { area })
              : tr(locale, "Venues in {area} with their own price sheet", "{area}自己公布价目的场地", { area })}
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
  const amount = headlineAmount(pkg) ?? pkg.priceAsPublished ?? tr(locale, "price not yet sourced", "价格尚未找到出处");
  return `${pkg.fromPrice ? tr(locale, "from ", "起 ") : ""}${amount} ${unitLabel(pkg.unit, locale)} · ${basisLabel(pkg.basis, locale)}`;
}

function lowOf(pkg: PackagePrice): number | null {
  return pkg.amount ?? pkg.rangeLow ?? null;
}

export function PackageContextSections({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const { vendor, siblings, elsewhere, budget, perGuest, target, sheetRank, indexRank } = packageContext(pkg);
  const unit = unitLabel(pkg.unit, locale);
  return (
    <div className="context">
      {target != null && (sheetRank || indexRank) ? (
        <section className="context-block">
          <h3>{tr(locale, "How this price compares", "这个价格在名单中的位置")}</h3>
          {sheetRank && vendor ? (
            <p>
              {tr(locale, "{name} has {count} lines priced {unit}; {cheaper} cost less than this one and {dearer} cost more.", "{name} 有 {count} 条按{unit}计价的价目，其中 {cheaper} 条比这一条便宜，{dearer} 条比它贵。", { name: vendor.name, count: sheetRank.count, unit, cheaper: sheetRank.cheaper, dearer: sheetRank.dearer })}
            </p>
          ) : null}
          {indexRank ? (
            <p>
              {tr(
                locale,
                "Against {count} lines priced {unit} on other vendors’ own sheets, {cheaper} cost less and {dearer} cost more. They run from {min} to {max}, with a median of {median}, {position}.",
                "放到其他商家自己公布的 {count} 条{unit}价目里，{cheaper} 条更便宜，{dearer} 条更贵；这些价目从 {min} 到 {max}，中位数是 {median}，{position}。",
                {
                  count: indexRank.count,
                  unit,
                  cheaper: indexRank.cheaper,
                  dearer: indexRank.dearer,
                  min: money(indexRank.min),
                  max: money(indexRank.max),
                  median: money(indexRank.median),
                  position:
                    target === indexRank.median
                      ? tr(locale, "the same as this line", "与这一条相同")
                      : indexRank.median > target
                        ? tr(locale, "{gap} above this one", "比这一条高 {gap}", { gap: money(Math.abs(indexRank.median - target)) })
                        : tr(locale, "{gap} below this one", "比这一条低 {gap}", { gap: money(Math.abs(indexRank.median - target)) }),
                },
              )}
            </p>
          ) : null}
        </section>
      ) : null}
      <SourceFactsBlock facts={sourceFacts([pkg], locale)} locale={locale} />
      {vendor ? <p>{readingGuide([pkg], locale, vendor)}</p> : null}
      <QuestionsBlock questions={questionsToAsk([pkg], locale, vendor, { always: true })} locale={locale} />
      {siblings.length && vendor ? (
        <section className="context-block">
          <h3>{tr(locale, "Other lines on the {name} sheet", "{name} 的其他配套", { name: vendor.name })}</h3>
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
          <h3>{tr(locale, "Closest prices for the same unit elsewhere", "其他场地价位最接近的配套")}</h3>
          <p className="note">
            {tr(locale, "Only lines priced the same way ({unit}) are compared, sorted by how far each is from this page’s price. Inclusions and tax wording differ, so open each one before comparing.", "只比较同一计价单位（{unit}）的配套，按与本页价格的差额排列。包含项目和税项各不相同，请点进去再比较。", { unit: unitLabel(pkg.unit, locale) })}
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
