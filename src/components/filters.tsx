"use client";

import { useMemo, useState } from "react";
import { AREAS, areaName } from "@/lib/areas";
import { copy } from "@/lib/i18n";
import type { Locale, PackagePrice, Vendor } from "@/lib/types";
import { VendorCard, type CardPrice } from "./vendor-card";

export type ListingRow = { vendor: Vendor; lead: PackagePrice | null; card: CardPrice };

export function ListingBrowser({
  locale,
  rows,
  areaLocked,
}: {
  locale: Locale;
  rows: ListingRow[];
  areaLocked?: string;
}) {
  const t = copy(locale);
  const [area, setArea] = useState(areaLocked ?? "");
  const [max, setMax] = useState("");
  const [minTables, setMinTables] = useState("");
  const [basis, setBasis] = useState("");
  const [sort, setSort] = useState("asc");
  const [fresh, setFresh] = useState(false);

  const items = useMemo(() => {
    const maxN = max ? Number(max) : undefined;
    const minN = minTables ? Number(minTables) : undefined;
    const filtered = rows.filter(({ vendor, lead }) => {
      if (!areaLocked && area && area !== "all") {
        if (area === "klang-valley") {
          if (vendor.areaSlug === "singapore") return false;
        } else if (vendor.areaSlug !== area) return false;
      }
      if (!lead) return !(maxN || minN || basis || fresh);
      if (fresh && lead.stale) return false;
      if (basis && lead.basis !== basis) return false;
      if (maxN && (lead.amount ?? 0) > maxN) return false;
      if (minN && lead.minTables != null && lead.minTables > minN) return false;
      return true;
    });
    filtered.sort((a, b) => {
      const av = a.lead?.amount ?? Number.MAX_SAFE_INTEGER;
      const bv = b.lead?.amount ?? Number.MAX_SAFE_INTEGER;
      return sort === "desc" ? bv - av : av - bv;
    });
    return filtered;
  }, [rows, area, areaLocked, max, minTables, basis, sort, fresh]);

  return (
    <>
      <form className="filters" onSubmit={(event) => event.preventDefault()}>
        {areaLocked ? null : (
          <label>
            {t.filterArea}
            <select value={area} onChange={(event) => setArea(event.target.value)}>
              <option value="">{t.any}</option>
              {Object.keys(AREAS).map((slug) => (
                <option key={slug} value={slug}>
                  {areaName(slug, locale)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t.filterMax}
          <input value={max} onChange={(event) => setMax(event.target.value)} type="number" min={0} />
        </label>
        <label>
          {t.filterMin}
          <input value={minTables} onChange={(event) => setMinTables(event.target.value)} type="number" min={0} />
        </label>
        <label>
          {t.filterBasis}
          <select value={basis} onChange={(event) => setBasis(event.target.value)}>
            <option value="">{t.any}</option>
            <option value="nett">nett</option>
            <option value="plus_plus">++</option>
            <option value="plus">+</option>
            <option value="before_tax">{locale === "zh" ? "另加服务税" : "before tax"}</option>
            <option value="as_printed">{locale === "zh" ? "原文" : "as printed"}</option>
          </select>
        </label>
        <label>
          {t.filterSort}
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="asc">{t.low}</option>
            <option value="desc">{t.high}</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={fresh} onChange={(event) => setFresh(event.target.checked)} />
          {t.filterFresh}
        </label>
      </form>
      {items.length === 0 ? <p>{t.empty}</p> : null}
      <p className="note">
        {items.length} {t.results}. {t.basisNote}
      </p>
      <div className="cards">
        {items.map(({ vendor, card }) => (
          <VendorCard
            key={vendor.slug}
            locale={locale}
            name={vendor.name}
            area={vendor.areaSlug}
            price={card}
            href={`/${locale}/vendors/${vendor.slug}/`}
          />
        ))}
      </div>
    </>
  );
}
