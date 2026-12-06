import type { Draft } from "./extract.ts";

export const STALE_AFTER_MONTHS = 6;

const RANGES: Record<Draft["unit"], [number, number]> = {
  per_table: [1000, 9000],
  per_person: [150, 900],
  package: [400, 20000],
};

export type Validated = Draft & { stale: boolean; staleReason?: string; warnings: string[] };

function addMonths(isoDate: string, months: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

export function validateDraft(draft: Draft, observedAt: string, asOf: string): { ok: Validated | null; issues: string[] } {
  const issues: string[] = [];
  const warnings: string[] = [];
  if (draft.amount != null) {
    const [min, max] = RANGES[draft.unit];
    if (draft.amount < min || draft.amount > max) {
      issues.push(`${draft.vendorSlug}/${draft.key}: ${draft.amount} ${draft.unit} is outside ${min}–${max}`);
    }
  }
  if (draft.unit === "per_table" && draft.paxPerTable && draft.paxPerTable !== 10) {
    warnings.push(`${draft.vendorSlug}/${draft.key}: pax per table is ${draft.paxPerTable}, not the usual 10`);
  }
  let stale = false;
  let staleReason: string | undefined;
  if (draft.validUntil && draft.validUntil < asOf) {
    stale = true;
    staleReason = `Printed validity ended ${draft.validUntil}.`;
  } else if (draft.contextEnded && draft.contextEnded < asOf) {
    stale = true;
    staleReason = `The only date on the source is ${draft.contextEnded}, which is before ${asOf}.`;
  } else if (addMonths(observedAt, STALE_AFTER_MONTHS) < asOf) {
    stale = true;
    staleReason = `Observed ${observedAt}, more than ${STALE_AFTER_MONTHS} months before ${asOf}.`;
  }
  if (issues.length) return { ok: null, issues };
  return { ok: { ...draft, stale, staleReason, warnings }, issues: warnings };
}

export function findDuplicates(drafts: Validated[]): string[] {
  const ids = new Set<string>();
  const issues: string[] = [];
  for (const draft of drafts) {
    const id = `${draft.vendorSlug}|${draft.key}`;
    if (ids.has(id)) issues.push(`Duplicate package key ${id}`);
    ids.add(id);
  }
  return issues;
}
