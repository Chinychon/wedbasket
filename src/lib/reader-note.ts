const INTERNAL =
  /403|fetch tool|web fetch|direct download|cloudflare challenge|robots\.txt|project notes|pipeline|search snippet|skipped sites|text extraction|inferred from page order/i;

export function readerNote(text?: string | null): string {
  if (!text) return "";
  return text
    .split(/(?<=[.。;；])\s*/)
    .map((part) => part.trim())
    .filter((part) => part && !INTERNAL.test(part))
    .join(" ")
    .trim();
}
