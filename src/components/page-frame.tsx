"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/types";

export function PageFrame({ locale, children }: { locale: Locale; children: ReactNode }) {
  const pathname = usePathname() || "";
  const home = pathname === `/${locale}` || pathname === `/${locale}/`;
  if (home) return children;
  const zh = locale === "zh";
  return (
    <div className="wrap ruled inner-page">
      <div className="inner-grid">
        <div className="inner-main">{children}</div>
        <aside className="side-panel">
          <p className="meta">{zh ? "这一页" : "On this page"}</p>
          <p>{zh ? `${pathname} 的价格按公开文件原文列出，并附出处和读取日期。` : `Prices on ${pathname} stay in the published wording, with the source and the date read.`}</p>
          <p>
            <Link className="btn seal" href={`/${locale}/enquire/`}>
              {zh ? "查询" : "Enquire"}
            </Link>
          </p>
          <p>
            <Link href={`/${locale}/sources/`}>{zh ? "查看出处" : "See the sources"}</Link>
          </p>
          <p>
            <Link href={`/${locale}/vendors/`}>{zh ? "场地索引" : "Venue index"}</Link>
          </p>
          <p>
            <Link href={`/${locale}/prices/`}>{zh ? "价格索引" : "Price index"}</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
