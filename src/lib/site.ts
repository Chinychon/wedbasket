export function siteUrl(): string {
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://wedbasket-preview.chin-gabriel.workers.dev";
  return raw.replace(/\/$/, "");
}

export function allowIndex(): boolean {
  const value = process.env.ALLOW_INDEX;
  return value === "1" || value === "true";
}

export function canonical(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const withSlash = clean.endsWith("/") ? clean : `${clean}/`;
  return `${siteUrl()}${withSlash === "//" ? "/" : withSlash}`;
}
