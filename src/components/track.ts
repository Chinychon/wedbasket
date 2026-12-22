"use client";

type PostHogLike = { capture: (event: string, properties?: Record<string, unknown>) => void };

/** Send one analytics event if PostHog is loaded. Never send names or numbers people typed. */
export function track(event: string, properties?: Record<string, string | number | boolean | null | undefined>): void {
  if (typeof window === "undefined") return;
  const posthog = (window as unknown as { posthog?: PostHogLike }).posthog;
  posthog?.capture?.(event, properties);
}
