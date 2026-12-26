# WedBasket 婚篮

WedBasket is a wedding price index for the Klang Valley. English pages live under `/en/`, Chinese pages under `/zh/`, and Malay (Bahasa Malaysia) pages under `/ms/`. A price appears only when a saved public file contains it and `npm run pipeline:sign` has signed that extraction.

## Run locally

```bash
npm install
npm run pipeline
npm run pipeline:sign
npm run build
npx serve out -l 4173
```

`npm run pipeline` reads the snapshots in `data/snapshots`. If a fingerprint is unsigned, that price stays off the public catalog. `npm run pipeline:sign` is the gate. Do not hand-edit `data/review/approvals.json` to fake a signature.

`npm run sync` imports the compiled CSVs in `data/compiled/` and writes `migrations/seed.sql`. The sync is safe to re-run: rows upsert by source id, vendor slug, package id and photo id. Compiled rows keep `source_url`, `source_name` and `retrieved_at` in separate columns. They are marked `imported`. Snapshot prices still have to pass `npm run pipeline:sign`.

## What is on the site

Banquet venues, hotel ballrooms, the restaurant ballroom on file, bridal studios, church weddings, tea ceremony, guo da li, wedding cars, a price guide, a per-table budget note, and an FAQ. Each priced row shows the source name, the URL and the retrieval date. A missing price says “Price not yet sourced”.

The enquiry form is a preview. It does not send. WhatsApp buttons are hidden.

## Languages

`src/lib/locales.ts` is the one list of languages: URL prefix, hreflang, `<html lang>`, Open Graph locale, menu label, text direction, font stack and thin-page threshold. Static params, the sitemap, hreflang alternates, the language menu, the export fix-up, the thin-page check and the Worker all read it.

English and Chinese are the authored languages: copy and data carry an `en` and a `zh` string. Every other language is translated from the English string:

- UI words that client components need (navigation, form labels, price units, area names) are copy objects in `src/lib/i18n.ts`, type-checked against the English one.
- Everything else (essays, vendor summaries and facts, capacity notes, generated sentences) goes through `tr()` / `localize()` in `src/lib/localize.ts`, which looks the English string up in `src/content/translations/<code>.json`. Sentences with variable parts are keyed by a template such as `"minimum {n} tables"`.

Venue-printed text stays as printed in every language: package names, inclusions, source notes, church-fee items and the quotes behind vendor facts. Package tax notes are translated: Chinese from the map in `src/lib/tax-notes.ts`, other languages from the catalog. The Chinese pages show the rest of this printed text in English too.

The build records any English string that a non-authored language rendered without a translation and fails with the list (`node scripts/i18n.mjs check`). It also fails if a translation changes a number, URL, email, `{placeholder}`, `++`, `RM`/`MYR` or `%` (`scripts/i18n-parity.mjs`, also run by `npm test`).

```bash
npm run i18n:missing   # builds, then writes .i18n/missing.<code>.json with every untranslated string
npm run i18n:check     # fact parity of the catalogs only
```

To add a language:

1. Add an entry to `LOCALES` in `src/lib/locales.ts` (use `dir: "rtl"` for a right-to-left language; add its font in `src/app/layout.tsx` if the Latin fonts do not cover it).
2. Add its copy object to `src/lib/i18n.ts` (`const xx = { ... } satisfies typeof en;` and add it to `COPIES`), and its WhatsApp lines to `worker/whatsapp.js` (`COPY` and `WHATSAPP_LABEL`) and `src/lib/whatsapp.ts`.
3. Create `src/content/translations/<code>.json` as `{}`, run `npm run i18n:missing`, translate `.i18n/missing.<code>.json` and merge it into the catalog. Add the month names as `"month:January"` and so on.
4. `npm test && npm run build`.

## Preview indexing

Leave `ALLOW_INDEX` unset. The preview then sends `X-Robots-Tag: noindex, nofollow`, a robots meta tag, and `robots.txt` with `Disallow: /`. Set `ALLOW_INDEX=1` only when the site should be indexable. A build-time check also noindexes any page under its language's word threshold (`minWords` in `src/lib/locales.ts`: 350 tokens for English, Chinese and Malay, where a Chinese character counts as one token), or with more than 40% repeated template text, and drops that page from the sitemap. A Malay page is compared with Malay and English pages; English and Chinese pages are compared with each other, as before.

## Cloudflare deploy

Gabriel deploys this. The Worker name is `wedbasket-preview`.

1. Create a D1 database named `wedbasket` and an R2 bucket named `wedbasket-images`.
2. `wrangler.jsonc` already holds the real `wedbasket` D1 `database_id`.
3. Apply `migrations/schema.sql`, then `migrations/seed.sql`, then `migrations/enquiries.sql`.
4. Upload `public/editorial/*` to R2 under `editorial/`.
5. Build, then deploy the Worker with the `out` assets, the `DB` binding and the `MEDIA` binding.

```bash
npm run build
npx wrangler d1 execute wedbasket --file=migrations/schema.sql --remote
npx wrangler d1 execute wedbasket --file=migrations/seed.sql --remote
npx wrangler d1 execute wedbasket --file=migrations/enquiries.sql --remote
npx wrangler deploy
```

`SITE_URL` sets canonicals. PostHog loads only when `POSTHOG_KEY` is set and the request host equals `PRODUCTION_HOST`. Leave both unset on the preview.

`POST /api/enquiry` writes to D1. WhatsApp renders only when `WHATSAPP_NUMBER` is set. Turnstile is checked only when both Turnstile keys are set. Resend sends only when `NOTIFY_ENABLED` is `true`, the Resend key and both notify addresses are set, and the host equals `PRODUCTION_HOST`.

## Photographs

See [PHOTO-CREDITS.md](PHOTO-CREDITS.md). The pictures are atmosphere, not photographs of the listed venues.

## Sources

See [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md).
