# Deploying WedBasket

WedBasket runs on **Cloudflare Workers** through [OpenNext](https://opennext.js.org/cloudflare),
the same platform as medbay-web. Catalogue pages are prerendered at build time and served from
Workers static assets. Listing filters and the enquiry form run in the Worker. Enquiries are
stored in **Cloudflare D1**.

## One-time setup

1. **Create the database** (free tier is enough):

   ```bash
   npx wrangler login
   npx wrangler d1 create wedbasket
   ```

   Copy the `database_id` it prints into `wrangler.jsonc` in place of
   `REPLACE_WITH_D1_DATABASE_ID`, and commit that change.

2. **Create the table**:

   ```bash
   npm run db:migrate:remote
   ```

   This applies `migrations/0001_enquiries.sql`. Wrangler records which migrations have run, so
   the command is safe to repeat after new migrations are added.

3. **Connect the repo** in the Cloudflare dashboard: Workers & Pages → Create → Import a
   repository → `Chinychon/wedbasket`.
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Build variables (Settings → Build → Variables):
     - `NEXT_PUBLIC_SITE_URL` – the public origin, e.g. `https://www.example.com`. The build
       fails without it so canonical URLs never point at localhost.
     - `NEXT_PUBLIC_WHATSAPP_E164` – the desk number, digits only. Optional.
     - `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` – optional analytics.

   After that, merging into `main` deploys.

4. **Add the custom domain** under the Worker's Settings → Domains & Routes.

5. **Search Console**: add the domain property, then submit `/sitemap.xml`. `robots.txt` only
   allows crawling when `NEXT_PUBLIC_SITE_URL` is set and is not a `workers.dev` address, so
   preview deployments are never indexed.

## Deploying from a laptop

```bash
npm run deploy        # build + deploy with your wrangler login
npm run preview       # build, then serve the Worker locally on :8787
```

## Reading enquiries

```bash
npx wrangler d1 execute wedbasket --remote --command \
  "SELECT id, created_at, vendor_slug, name, whatsapp, event_date, tables, budget, status FROM enquiries ORDER BY created_at DESC LIMIT 50"
```

Move an enquiry along with
`UPDATE enquiries SET status = 'contacted', status_note = '…' WHERE id = '…'`.
Statuses: `new`, `contacted`, `introduced`, `closed`, `spam`. Delete a row when a couple asks
(the privacy page promises this).

## When prices go stale

A price is marked stale at **build time** (`asOf` in `data/published.json`). A site that is not
rebuilt keeps yesterday's flags. Any merge rebuilds it; to refresh without a code change, use
**Retry deployment** on the latest build in the dashboard.
