import Script from "next/script";
import { POSTHOG_HOST, POSTHOG_KEY } from "@/lib/brand";

/**
 * PostHog, as on medbay-web: off unless NEXT_PUBLIC_POSTHOG_KEY is set at build
 * time, loaded after the page is idle, no autocaptured inputs, and never sent
 * from localhost. Events are sent with track() in components/track.tsx.
 */
export function Analytics() {
  if (!POSTHOG_KEY) return null;
  const config = JSON.stringify({
    api_host: POSTHOG_HOST,
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: { dom_event_allowlist: ["click"], element_allowlist: ["a", "button"] },
    mask_all_text: false,
    disable_session_recording: true,
  });
  const snippet = `!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset identify alias people.set people.set_once set_config".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
if(!/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)){posthog.init(${JSON.stringify(POSTHOG_KEY)},${config});}`;
  return (
    <Script id="posthog" strategy="lazyOnload">
      {snippet}
    </Script>
  );
}
