"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    posthog?: { capture: (event: string, props?: Record<string, unknown>) => void };
    __WEDBASKET_PROD__?: boolean;
  }
}

export function track(event: string, props?: Record<string, unknown>) {
  if (!window.__WEDBASKET_PROD__ || !window.posthog) return;
  window.posthog.capture(event, props);
}

export function EnquiryAnalytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest("a[data-channel]");
      if (!link) return;
      track("contact_channel_clicked", {
        channel: link.getAttribute("data-channel"),
        placement: link.getAttribute("data-placement") || "page",
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
