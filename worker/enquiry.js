import { isLocale } from "../src/lib/locales.ts";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s\-().]{7,20}$/;

export function productionHost(env) {
  return String((env && env.PRODUCTION_HOST) || "")
    .trim()
    .toLowerCase();
}

export function isProductionHost(request, env) {
  const expected = productionHost(env);
  if (!expected) return false;
  return new URL(request.url).hostname.toLowerCase() === expected;
}

export function turnstileConfigured(env) {
  return Boolean(env && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET);
}

function strip(value, max) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function digits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function honeypotFilled(body) {
  return Boolean(strip(body && body.company_website, 120));
}

export function validateEnquiry(body) {
  const name = strip(body && body.name, 100);
  const phone = strip(body && body.phone, 20);
  const email = strip(body && body.email, 160).toLowerCase();
  const details = strip(body && body.details, 2000);
  const errors = [];
  if (name.length < 2) errors.push("name");
  const phoneOk = Boolean(phone && PHONE.test(phone) && digits(phone).length >= 8);
  const emailOk = Boolean(email && EMAIL.test(email));
  if (!phoneOk && !emailOk) errors.push("contact");
  if (email && !emailOk) errors.push("email");
  if (phone && !phoneOk) errors.push("phone");
  return {
    ok: errors.length === 0,
    errors,
    row: {
      name,
      phone: phoneOk ? phone : null,
      email: emailOk ? email : null,
      details: details || null,
    },
  };
}

export async function verifyTurnstile(token, secret, ip, fetchImpl = fetch) {
  if (!token || !secret) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    if (!response.ok) return false;
    const result = await response.json();
    return Boolean(result && result.success === true);
  } catch {
    return false;
  }
}

export async function rateLimit(db, ip, now = Date.now()) {
  if (!db || !ip) return { ok: true };
  const windowStart = Math.floor(now / 60000) * 60;
  const row = await db.prepare("SELECT count FROM enquiry_rate WHERE ip = ? AND window_start = ?").bind(ip, windowStart).first();
  const count = row ? Number(row.count) : 0;
  if (count >= 5) return { ok: false };
  await db
    .prepare(
      "INSERT INTO enquiry_rate (ip, window_start, count) VALUES (?, ?, 1) ON CONFLICT(ip, window_start) DO UPDATE SET count = count + 1",
    )
    .bind(ip, windowStart)
    .run();
  return { ok: true };
}

function clip(value, max) {
  const text = strip(value, max);
  return text || null;
}

export function attribution(body) {
  return {
    gclid: clip(body && body.gclid, 200),
    gbraid: clip(body && body.gbraid, 200),
    wbraid: clip(body && body.wbraid, 200),
    gad_campaignid: clip(body && body.gad_campaignid, 80),
    utm_source: clip(body && body.utm_source, 120),
    utm_medium: clip(body && body.utm_medium, 120),
    utm_campaign: clip(body && body.utm_campaign, 160),
    utm_term: clip(body && body.utm_term, 160),
    utm_content: clip(body && body.utm_content, 160),
    landing_page: clip(body && body.landing_page, 300),
    ad_click_at: clip(body && body.ad_click_at, 40),
  };
}

export async function insertEnquiry(db, row) {
  await db
    .prepare(
      `INSERT OR IGNORE INTO enquiries (
        id, created_at, name, phone, email, details, page, locale, referrer, subject_slug,
        vendor_slug, package_id, event_date, guests, tables_count, budget,
        gclid, gbraid, wbraid, gad_campaignid, utm_source, utm_medium, utm_campaign, utm_term, utm_content,
        landing_page, ad_click_at, status, is_preview
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
    )
    .bind(
      row.id,
      row.created_at,
      row.name,
      row.phone,
      row.email,
      row.details,
      row.page,
      row.locale,
      row.referrer,
      row.subject_slug,
      row.vendor_slug,
      row.package_id,
      row.event_date,
      row.guests,
      row.tables_count,
      row.budget,
      row.gclid,
      row.gbraid,
      row.wbraid,
      row.gad_campaignid,
      row.utm_source,
      row.utm_medium,
      row.utm_campaign,
      row.utm_term,
      row.utm_content,
      row.landing_page,
      row.ad_click_at,
      row.is_preview,
    )
    .run();
}

export function notifyAllowed(request, env) {
  return Boolean(
    env &&
      env.NOTIFY_ENABLED === "true" &&
      env.RESEND_API_KEY &&
      env.NOTIFY_EMAIL_TO &&
      env.NOTIFY_EMAIL_FROM &&
      isProductionHost(request, env),
  );
}

export async function notifyEnquiry(request, env, row, fetchImpl = fetch) {
  if (!notifyAllowed(request, env)) return false;
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.NOTIFY_EMAIL_FROM,
      to: [env.NOTIFY_EMAIL_TO],
      subject: `New enquiry — ${row.name}`,
      text: [
        `Name: ${row.name}`,
        `Phone: ${row.phone || ""}`,
        `Email: ${row.email || ""}`,
        `Page: ${row.page || ""}`,
        `Locale: ${row.locale || ""}`,
        `Vendor: ${row.vendor_slug || ""}`,
        `Package: ${row.package_id || ""}`,
        `Details: ${row.details || ""}`,
        `Id: ${row.id}`,
      ].join("\n"),
    }),
  });
  return response.ok;
}

function json(status, payload, extra = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });
}

export async function handleEnquiry(request, env, ctx, fetchImpl = fetch) {
  const site = request.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin" && site !== "none") return json(403, { ok: false, error: "forbidden" });
  if (request.method !== "POST") return json(405, { ok: false, error: "method" });

  const ip = request.headers.get("CF-Connecting-IP") || "";
  const limited = await rateLimit(env && env.DB, ip);
  if (!limited.ok) return json(429, { ok: false, error: "rate_limited" }, { "retry-after": "60" });

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: "invalid" });
  }

  if (honeypotFilled(body)) return json(200, { ok: true });

  if (turnstileConfigured(env)) {
    const passed = await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET, ip, fetchImpl);
    if (!passed) return json(403, { ok: false, error: "verification" });
  }

  const checked = validateEnquiry(body);
  if (!checked.ok) return json(400, { ok: false, error: "validation", fields: checked.errors });
  if (!env || !env.DB) return json(503, { ok: false, error: "unavailable" });

  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/i.test(body.id) ? body.id : crypto.randomUUID();
  const guests = Number(body.guests);
  const tables = Number(body.tables);
  const row = {
    id,
    created_at: new Date().toISOString(),
    ...checked.row,
    page: clip(body.page, 300),
    locale: isLocale(String(body.locale || "")) ? body.locale : "en",
    referrer: clip(body.referrer, 160),
    subject_slug: clip(body.subject_slug, 160),
    vendor_slug: clip(body.vendor_slug, 160),
    package_id: clip(body.package_id, 200),
    event_date: clip(body.event_date, 20),
    guests: Number.isFinite(guests) && guests > 0 ? Math.round(guests) : null,
    tables_count: Number.isFinite(tables) && tables > 0 ? Math.round(tables) : null,
    budget: clip(body.budget, 80),
    ...attribution(body),
    is_preview: isProductionHost(request, env) ? 0 : 1,
  };
  await insertEnquiry(env.DB, row);

  if (notifyAllowed(request, env)) {
    const task = notifyEnquiry(request, env, row, fetchImpl)
      .then(async (sent) => {
        if (!sent || !env.DB) return;
        await env.DB.prepare("UPDATE enquiries SET notified_at = ? WHERE id = ?").bind(new Date().toISOString(), row.id).run();
      })
      .catch(() => {});
    if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(task);
    else await task;
  }

  return json(200, { ok: true, id: row.id, preview: row.is_preview === 1 });
}
