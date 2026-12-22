# WedBasket 婚篮

WedBasket is a wedding price index for the Klang Valley. English pages live under `/en/`. Chinese pages live under `/zh/`. A price appears only when a saved public file contains it and `npm run pipeline:sign` has signed that extraction.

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

## Preview indexing

Leave `ALLOW_INDEX` unset. The preview then sends `X-Robots-Tag: noindex, nofollow`, a robots meta tag, and `robots.txt` with `Disallow: /`. Set `ALLOW_INDEX=1` only when the site should be indexable. A build-time check also noindexes any page under 350 English words, or 560 Chinese characters, or with more than 40% repeated template text, and drops that page from the sitemap.

## Cloudflare deploy

Gabriel deploys this. The Worker name is `wedbasket-preview`.

1. Create a D1 database named `wedbasket` and an R2 bucket named `wedbasket-images`.
2. Put the real D1 `database_id` into `wrangler.jsonc`. The committed id is a placeholder.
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
