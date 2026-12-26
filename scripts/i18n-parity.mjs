/**
 * Fact parity between an English catalog key and its translation. A translation may reword
 * everything except the facts: every number (with its decimals and thousands separators, so
 * the digits inside "RM 1,388++" too), URL, email address, {placeholder}, "++" and "RM"/"MYR"
 * must appear in the translation exactly as often as in the English.
 */

const URL = /https?:\/\/[^\s)"'<>]+/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PLACEHOLDER = /\{\w+\}/g;
const NUMBER = /\d+(?:[.,]\d+)*/g;

function strip(text, pattern) {
  return text.replace(pattern, " ");
}

function bag(items) {
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
}

function diff(label, a, b) {
  const left = bag(a);
  const right = bag(b);
  const out = [];
  for (const key of new Set([...left.keys(), ...right.keys()])) {
    const l = left.get(key) ?? 0;
    const r = right.get(key) ?? 0;
    if (l !== r) out.push(`${label} ${JSON.stringify(key)}: ${l} in English, ${r} in translation`);
  }
  return out;
}

export function facts(text) {
  const urls = text.match(URL) ?? [];
  const noUrl = strip(text, URL);
  const emails = noUrl.match(EMAIL) ?? [];
  const noEmail = strip(noUrl, EMAIL);
  const placeholders = noEmail.match(PLACEHOLDER) ?? [];
  const plain = strip(noEmail, PLACEHOLDER);
  return {
    urls,
    emails,
    placeholders,
    numbers: plain.match(NUMBER) ?? [],
    plusPlus: plain.match(/\+\+/g) ?? [],
    currency: plain.match(/\b(?:RM|MYR)/g) ?? [],
    percent: plain.match(/%/g) ?? [],
  };
}

export function parityProblems(en, translation) {
  if (typeof translation !== "string" || !translation.trim()) return ["empty translation"];
  const a = facts(en);
  const b = facts(translation);
  return [
    ...diff("url", a.urls, b.urls),
    ...diff("email", a.emails, b.emails),
    ...diff("placeholder", a.placeholders, b.placeholders),
    ...diff("number", a.numbers, b.numbers),
    ...diff("token", a.plusPlus, b.plusPlus),
    ...diff("currency", a.currency, b.currency),
    ...diff("percent", a.percent, b.percent),
  ];
}
