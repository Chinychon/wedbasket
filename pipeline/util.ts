import { createHash } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function loose(value: string): string {
  return value.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

export function need(text: string, literal: string, label: string): void {
  if (!text.includes(literal)) {
    throw new Error(`${label}: source text is missing ${JSON.stringify(literal)}`);
  }
}

export function needLoose(text: string, literal: string, label: string): void {
  if (!loose(text).includes(loose(literal))) {
    throw new Error(`${label}: source text is missing ${JSON.stringify(literal)}`);
  }
}

export function squash(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function needSquash(text: string, literal: string, label: string): void {
  if (!squash(text).includes(squash(literal))) {
    throw new Error(`${label}: source text is missing a spaced form of ${JSON.stringify(literal)}`);
  }
}

export function sliceBetween(text: string, start: string, end: string | null, label: string): string {
  const i = text.indexOf(start);
  if (i < 0) throw new Error(`${label}: missing start ${JSON.stringify(start)}`);
  const from = i;
  if (!end) return text.slice(from);
  const j = text.indexOf(end, i + start.length);
  if (j < 0) throw new Error(`${label}: missing end ${JSON.stringify(end)}`);
  return text.slice(from, j);
}

export function bulletLines(section: string): string[] {
  const out: string[] = [];
  for (const raw of section.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("•") || line.startsWith("♥")) {
      const cleaned = line.replace(/^[•♥]\s*/, "").replace(/\s+/g, " ").trim();
      if (cleaned) out.push(cleaned);
    }
  }
  return out;
}

export function fingerprint(parts: Array<string | number | null | undefined>): string {
  return sha256(parts.map((part) => String(part ?? "")).join("|"));
}

export function asOfDate(iso: string): string {
  return iso.slice(0, 10);
}
