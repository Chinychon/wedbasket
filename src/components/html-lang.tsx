"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { localeFromPath, localeInfo } from "@/lib/locales";

export function HtmlLang() {
  const pathname = usePathname() || "/";
  useLayoutEffect(() => {
    const info = localeInfo(localeFromPath(pathname));
    document.documentElement.lang = info.htmlLang;
    document.documentElement.dir = info.dir;
  }, [pathname]);
  return null;
}
