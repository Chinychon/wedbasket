# WedBasket

Published wedding prices for Chinese and Christian weddings, starting with the Klang Valley. Couples find a dated per-table price. Vendors pay for the enquiry.

The suggested Chinese name is **婚篮**, with the line **价格写在明处**. The name is not confirmed, so the Chinese site uses WedBasket until `ZH_NAME_CONFIRMED` in `src/lib/brand.ts` is set to `true`.

## Run the site

```bash
npm install
npm run db:migrate:local   # once: creates the local D1 enquiries table
npm run dev
```

`npm run dev` and `npm run build` run the pipeline first. It reads the saved snapshots in `data/snapshots`, checks every price against a literal in that file, and writes `data/published.json` plus `data/catalog.sqlite`.

Open http://localhost:3000. `/` redirects to English (`/en`); Simplified Chinese is `/zh`.

Copy `.env.example` to `.env.local` for local settings. Enquiries are stored in Cloudflare D1 (emulated locally by wrangler). No secrets belong in the repo. Read [CLAUDE.md](CLAUDE.md) for conventions and [docs/DEPLOY.md](docs/DEPLOY.md) to go live.

## The pipeline

```bash
npm run pipeline          # offline, from snapshots
npm run review            # print every extracted price
npm run pipeline:refresh  # fetch the seed URLs again, respecting robots.txt
npm test
```

Live refresh uses `WedBasketBot/1.0`, reads `robots.txt`, waits between requests, and stores the raw response, the text, the URL, the time and a hash. `pdftotext` (poppler) is required for PDFs.

```bash
npm run pipeline:refresh -- --dry-run
npm run pipeline:refresh -- --only=sorot-prewedding-html
```

A weekly dry run is in `.github/workflows/refresh-prices.yml`. It does not commit. If a hotel changes a sentence the extractor needs, the job fails and a person looks.

## How a price is published

1. Add a directory under `data/snapshots/<id>/` with `meta.json` (`url`, `fetchedAt`, `sha256`, `status`, `bytes`, `robotsNotes`) and `text.txt`. Keep the raw PDF or HTML beside them.
2. Add an extractor in `pipeline/extract.ts`. It must throw if the printed amount is not in the text. Do not type a price the file does not contain.
3. Add the vendor in `pipeline/vendors.ts`, with a `mustMention` string that appears in the snapshot.
4. Run `npm run pipeline`. New prices are `pending_review` and are not on the public site.
5. Read the table. If it matches the file, `npm run pipeline:sign`. Signing stores a hash of the source file. A later fetch that changes the file drops the approval.

Validation rejects per-table prices outside MYR 1,000–9,000, per-person prices outside MYR 150–900, and duplicate package keys. A price is stale when its printed end date has passed, when the only date on the page is a past event, or when the observation is older than six months.

If a venue publishes no price, list it with `price on request`. Do not estimate.

## Pages

Home, banquet listing with filters, area pages, bridal studios, one page per vendor, a price guide with medians, English and Chinese keyword pages (`wedding banquet price per table KL`, `吉隆坡婚宴价格一桌`), enquiry, an about page for vendors, and a privacy notice. Church, tea ceremony, guo da li, cars, gowns and planners are real routes with an empty state until a source exists; they stay out of search results and the sitemap until something is priced. Le Méridien’s printed ROM price is the one solemnisation figure on file.

## Stack

Next.js 16 and TypeScript on Cloudflare Workers via OpenNext. Pages import `data/published.json` at build time; catalogue pages are prerendered. Enquiries go to Cloudflare D1 (`migrations/`), with validation, a honeypot and a per-number rate limit. PostHog analytics switch on when `NEXT_PUBLIC_POSTHOG_KEY` is set. CI (`.github/workflows/ci.yml`) runs lint, types, tests and the Worker build on every pull request.

## Photographs

Editorial photos in `public/editorial` are Unsplash images, credited in the footer. They are atmosphere, not photographs of the venues. The site serves WebP sizes made with `npm run images`.

## Sources

See [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md) for every file used and every site skipped.
