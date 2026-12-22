import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  // Preview and workers.dev deployments must not be indexed as duplicates.
  const production = process.env.NEXT_PUBLIC_SITE_URL && !/localhost|workers\.dev/.test(base);
  if (!production) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${base}/sitemap.xml`, host: base };
}
