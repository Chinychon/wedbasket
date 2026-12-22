export function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function SourceLink({ url }: { url: string }) {
  return (
    <a className="source-link" href={url} title={url} rel="noreferrer">
      {sourceLabel(url)}
    </a>
  );
}
