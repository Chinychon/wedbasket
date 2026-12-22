// Hosts that serve a venue's files without naming the venue. Show the file name instead.
const FILE_HOSTS = /(exactdn\.com|cloudfront\.net|amazonaws\.com|googleusercontent\.com|wp\.com|b-cdn\.net|digitaloceanspaces\.com|galaxy\.tf)$/i;

export function sourceLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (FILE_HOSTS.test(host)) {
      const file = decodeURIComponent(parsed.pathname.split("/").filter(Boolean).pop() || "");
      if (file) return file;
    }
    return host;
  } catch {
    return url;
  }
}

/** A link to the venue's own file. Inside a card (itself a link) pass `plain` to render text only. */
export function SourceLink({ url, plain }: { url: string; plain?: boolean }) {
  if (plain) return <span className="source-host">{sourceLabel(url)}</span>;
  return (
    <a className="source-link" href={url} title={url} target="_blank" rel="noopener noreferrer">
      {sourceLabel(url)}
    </a>
  );
}
