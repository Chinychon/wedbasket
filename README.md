# WedBasket

Published wedding prices for Chinese and Christian weddings, starting with the Klang Valley. Couples find a dated per-table price. Vendors pay for the enquiry.

The suggested Chinese name is **婚篮**, with the line **价格写在明处**. That pairing is a suggestion for the owner to confirm. It is marked as such in the Chinese interface.

## Run the site

```bash
npm install
npm run pipeline
npm run dev
```

`npm run dev` and `npm run build` run the pipeline first. It reads the saved snapshots in `data/snapshots`, checks every price against a literal in that file, and writes `data/published.json` plus `data/catalog.sqlite`.

Open http://localhost:3000. English is `/en`, Simplified Chinese is `/zh`.

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WHATSAPP_E164` when the desk has a number. The enquiry form saves to `data/enquiries.sqlite` either way. No secrets belong in the repo.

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

Home, banquet listing with filters, area pages, bridal studios, one page per vendor, a price guide with medians, English and Chinese keyword pages (`wedding banquet price per table KL`, `吉隆坡婚宴价格一桌`), enquiry, and an about page for vendors. Church, tea ceremony, guo da li, cars, gowns and planners are real routes with an empty state until a source exists. Le Méridien’s printed ROM price is the one solemnisation figure on file.

## Stack

Next.js, TypeScript, SQLite via Node’s `node:sqlite`. Pages read `data/published.json`, so rendering does not need a database server. Enquiries use a separate SQLite file. The app runs on Node and can be deployed to Vercel or any Node host. Set `NEXT_PUBLIC_SITE_URL` there. Do not point the WhatsApp variable at a guessed number.

## Photographs

Editorial photos in `public/editorial` are Unsplash images, credited in the footer. They are atmosphere, not photographs of the venues.

## Sources

See [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md) for every file used and every site skipped.
