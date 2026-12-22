# WedBasket — orientation & conventions

Read this before working in the repo (humans and AI agents). Deeper docs are in `docs/`.

WedBasket publishes **dated, sourced wedding prices** (Chinese banquets per table first, then
bridal studios) for the Klang Valley, in English (`/en`) and Simplified Chinese (`/zh`). Couples
compare, then send one enquiry; venues pay for introductions. **No price is ever typed by hand
or estimated** — every figure comes from a saved snapshot of the venue's own page or PDF.

## Architecture in one paragraph

Next.js 16 (App Router, TypeScript) deployed to **Cloudflare Workers** with OpenNext
(`wrangler.jsonc`, `open-next.config.ts`). A build-time **pipeline** (`pipeline/`) reads
`data/snapshots/*`, extracts prices, validates them and writes `data/published.json`, which the
pages import (no filesystem at runtime). Catalogue pages are prerendered; listing filters and
the enquiry server action run in the Worker. **Enquiries go to Cloudflare D1** (binding `DB`,
schema in `migrations/`). Analytics = PostHog (optional, env-gated). Deploy: `docs/DEPLOY.md`.

## Conventions that matter

- **Prices:** add or change them only through the pipeline (README → "How a price is
  published"). Extractors must `need()` the printed literal. Never edit `data/published.json`
  by hand; `npm run pipeline` regenerates it and CI checks it matches.
- **Copy:** UI strings live in `src/lib/i18n.ts` (`en` and `zh` must have the same keys —
  `satisfies typeof en` enforces it). Page-specific long copy sits in a `COPY` object per page.
  Never hard-code an English string in a shared component.
- **Brand:** `src/lib/brand.ts`. The Chinese name 婚篮 is **unconfirmed**; it only appears when
  `ZH_NAME_CONFIRMED` is true. Site URL, WhatsApp desk and PostHog keys are read there too.
- **SEO:** every page builds its metadata with `pageMetadata()` (`src/lib/seo.ts`): canonical,
  hreflang (`en`, `zh-Hans`, `x-default`), Open Graph. Placeholder pages (empty categories,
  areas with no venue) are `noindex` and left out of the sitemap.
- **Enquiries / personal data:** validation is in `src/lib/enquiry.ts` (pure, unit-tested);
  storage in `src/lib/enquiries-store.ts`. Nothing a couple types may go into a URL or an
  analytics event. Schema changes are new numbered files in `migrations/`.
- **Images:** editorial stock photos are pre-sized WebP (`npm run images`), rendered with
  `<Photo>`; Workers has no Next image optimiser.
- **Styling:** one stylesheet, `src/app/globals.css`, with tokens at the top (`--seal`,
  `--gold-ink` for small gold text, etc.). Mobile-first; breakpoint 760px.

## Verify before you push

```bash
npm run lint && npm run typecheck && npm test && npx opennextjs-cloudflare build
```

Locally: `npm run db:migrate:local` once, then `npm run dev` (D1 is emulated by wrangler).

## Where things live

| Area | Location |
| :--- | :--- |
| Pages | `src/app/[locale]/` (root layout is `[locale]/layout.tsx`) |
| 404s | `src/app/[locale]/not-found.tsx`, `src/app/global-not-found.tsx` |
| Catalogue access | `src/lib/catalog.ts`, listing logic in `src/components/directory.tsx` |
| Enquiry form + action | `src/app/[locale]/enquire/` |
| D1 schema | `migrations/` |
| SEO helpers, sitemap, robots | `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` |
| Price pipeline | `pipeline/` → `data/published.json` |
| Sources and skipped sites | `docs/DATA-SOURCES.md` |
| Deploy | `docs/DEPLOY.md`, `wrangler.jsonc` |
| Tests | `tests/`, `pipeline/*.test.ts` (`npm test`) |
