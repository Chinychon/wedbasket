import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every catalogue page is prerendered at build time from data/published.json and
// never revalidated, so the prerendered HTML is served straight from Workers
// static assets. No R2 bucket or KV namespace is needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
