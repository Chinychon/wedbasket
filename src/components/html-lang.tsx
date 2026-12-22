"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

function langFor(pathname: string) {
  return pathname === "/zh" || pathname.startsWith("/zh/") ? "zh-Hans" : "en";
}

export function HtmlLang() {
  const pathname = usePathname() || "/";
  useLayoutEffect(() => {
    document.documentElement.lang = langFor(pathname);
  }, [pathname]);
  return null;
}
