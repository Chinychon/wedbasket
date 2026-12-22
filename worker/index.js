import { handleEnquiry, isProductionHost, turnstileConfigured } from "./enquiry.js";
import { whatsappHref } from "./whatsapp.js";

const NOINDEX = "noindex, nofollow";

function indexingAllowed(env) {
  const value = env && env.ALLOW_INDEX;
  return value === "1" || value === "true";
}

function withPreviewHeaders(response, env) {
  const headers = new Headers(response.headers);
  if (!indexingAllowed(env)) headers.set("X-Robots-Tag", NOINDEX);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function serveMedia(request, env) {
  if (!env.MEDIA) return null;
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/media/")) return null;
  const key = decodeURIComponent(url.pathname.slice("/media/".length));
  if (!key || key.includes("..")) return new Response("Not found", { status: 404 });
  const object = await env.MEDIA.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=86400");
  if (!indexingAllowed(env)) headers.set("X-Robots-Tag", NOINDEX);
  return new Response(object.body, { headers });
}

function injectRuntime(html, env, request) {
  const bits = [];
  const production = isProductionHost(request, env);
  const key = env && env.POSTHOG_KEY;
  if (key && production) {
    const host = (env.POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
    bits.push(
      `<script src="${host}/static/array.js"></script><script>window.posthog&&posthog.init(${JSON.stringify(key)},{api_host:${JSON.stringify(host)},persistence:"localStorage"});window.__WEDBASKET_PROD__=true;</script>`,
    );
  }
  if (turnstileConfigured(env)) {
    bits.push(`<script>window.__WEDBASKET_TURNSTILE__=${JSON.stringify(env.TURNSTILE_SITE_KEY)};</script>`);
  }
  const href = env && env.WHATSAPP_NUMBER ? whatsappHref(env.WHATSAPP_NUMBER, new URL(request.url).pathname) : "";
  if (href) {
    const label = new URL(request.url).pathname.startsWith("/zh") ? "WhatsApp 查询" : "Ask on WhatsApp";
    bits.push(
      `<a class="whatsapp-live" href="${href}" target="_blank" rel="noopener noreferrer" data-channel="whatsapp" data-placement="floating">${label}</a>`,
    );
  }
  if (!bits.length) return html;
  return html.replace("</body>", `${bits.join("")}</body>`);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/enquiry" || url.pathname === "/api/enquiry/") {
      return withPreviewHeaders(await handleEnquiry(request, env, ctx), env);
    }

    const media = await serveMedia(request, env);
    if (media) return media;

    const asset = await env.ASSETS.fetch(request);
    const type = asset.headers.get("content-type") || "";
    if (type.includes("text/html")) {
      const html = injectRuntime(await asset.text(), env, request);
      return withPreviewHeaders(
        new Response(html, { status: asset.status, statusText: asset.statusText, headers: asset.headers }),
        env,
      );
    }
    return withPreviewHeaders(asset, env);
  },
};
