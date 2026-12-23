import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Catalog, PackagePrice, ReviewStatus, SourceRecord } from "../src/lib/types.ts";
import { extractSource, knownSourceIds } from "./extract.ts";
import { BOT_UA, decideRobots } from "./robots.ts";
import { SKIPPED } from "./skipped.ts";
import { fingerprint } from "./util.ts";
import { STALE_AFTER_MONTHS, validateDraft } from "./validate.ts";
import { VENDORS } from "./vendors.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const snapshotRoot = join(root, "data", "snapshots");
const approvalPath = join(root, "data", "review", "approvals.json");

type Meta = {
  sourceId: string;
  url: string;
  fetchedAt: string;
  status: number;
  sha256: string;
  bytes: number;
  robotsNotes: string;
  contentType?: string;
};

type ApprovalFile = {
  reviewer: string;
  note: string;
  items: Record<string, { approvedAt: string; note: string }>;
};

function args() {
  const list = process.argv.slice(2);
  return {
    live: list.includes("--live"),
    dryRun: list.includes("--dry-run"),
    sign: list.includes("--sign"),
    review: list.includes("--review"),
    only: list.find((arg) => arg.startsWith("--only="))?.slice("--only=".length) ?? null,
  };
}

function readMeta(sourceId: string): { meta: Meta; text: string } {
  const dir = join(snapshotRoot, sourceId);
  const meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")) as Meta;
  const textPath = join(dir, "text.txt");
  if (!existsSync(textPath)) throw new Error(`${sourceId}: text.txt missing`);
  return { meta, text: readFileSync(textPath, "utf8") };
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function liveFetch(sourceId: string, url: string, dryRun: boolean): Promise<{ meta: Meta; text: string } | { skipped: string }> {
  const robotsUrl = new URL("/robots.txt", url).toString();
  let robotsText: string | null = null;
  let robotsStatus = 0;
  try {
    const robotsResponse = await fetch(robotsUrl, { headers: { "User-Agent": BOT_UA } });
    robotsStatus = robotsResponse.status;
    robotsText = robotsResponse.ok ? await robotsResponse.text() : null;
    if (robotsStatus === 404) robotsText = null;
  } catch (error) {
    return { skipped: `robots fetch failed: ${error instanceof Error ? error.message : String(error)}` };
  }
  const decision = decideRobots(robotsText, robotsStatus === 404 ? 404 : robotsStatus, url);
  if (!decision.allowed) return { skipped: decision.note };
  await sleep(1600);
  const response = await fetch(url, { headers: { "User-Agent": BOT_UA, Accept: "*/*" } });
  if (!response.ok) return { skipped: `fetch HTTP ${response.status}` };
  const bytes = Buffer.from(await response.arrayBuffer());
  const sha = createHash("sha256").update(bytes).digest("hex");
  const contentType = response.headers.get("content-type") ?? "";
  const isPdf = contentType.includes("pdf") || url.split("?")[0]?.endsWith(".pdf") || bytes.subarray(0, 4).toString() === "%PDF";
  let text = "";
  if (isPdf) {
    const tmp = join("/tmp", `${sourceId}.pdf`);
    writeFileSync(tmp, bytes);
    text = execFileSync("pdftotext", ["-layout", tmp, "-"], { encoding: "utf8", maxBuffer: 20_000_000 });
  } else {
    text = bytes.toString("utf8").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, "\n");
  }
  const meta: Meta = {
    sourceId,
    url,
    fetchedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    status: response.status,
    sha256: sha,
    bytes: bytes.length,
    robotsNotes: decision.note,
    contentType,
  };
  if (!dryRun) {
    const dir = join(snapshotRoot, sourceId);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, isPdf ? "raw.pdf" : "raw.html"), bytes);
    writeFileSync(join(dir, "text.txt"), text);
    writeFileSync(join(dir, "meta.json"), JSON.stringify(meta, null, 2));
  }
  return { meta, text };
}

function loadApprovals(): ApprovalFile {
  if (!existsSync(approvalPath)) return { reviewer: "", note: "", items: {} };
  return JSON.parse(readFileSync(approvalPath, "utf8")) as ApprovalFile;
}

async function main() {
  const flags = args();
  const ids = knownSourceIds().filter((id) => !flags.only || id === flags.only);
  const issues: Catalog["issues"] = [];
  const sources: SourceRecord[] = [];
  const drafts: Array<{ draft: ReturnType<typeof validateDraft>["ok"]; source: Meta }> = [];

  for (const sourceId of ids) {
    const offline = readMeta(sourceId);
    let loaded = offline;
    if (flags.live) {
      const fresh = await liveFetch(sourceId, offline.meta.url, flags.dryRun);
      if ("skipped" in fresh) {
        issues.push({ level: "error", message: `${sourceId} live fetch skipped: ${fresh.skipped}` });
        if (flags.dryRun) continue;
      } else loaded = fresh;
    }
    sources.push({
      id: sourceId,
      url: loaded.meta.url,
      fetchedAt: loaded.meta.fetchedAt,
      sha256: loaded.meta.sha256,
      bytes: loaded.meta.bytes,
      status: loaded.meta.status,
      robotsNotes: loaded.meta.robotsNotes,
    });
    try {
      const extracted = extractSource(sourceId, loaded.text);
      for (const draft of extracted) {
        const checked = validateDraft(draft, loaded.meta.fetchedAt.slice(0, 10), new Date().toISOString().slice(0, 10));
        for (const issue of checked.issues) {
          issues.push({ level: checked.ok ? "warning" : "error", message: issue });
        }
        if (checked.ok) drafts.push({ draft: checked.ok, source: loaded.meta });
      }
    } catch (error) {
      issues.push({ level: "error", message: `${sourceId}: ${error instanceof Error ? error.message : String(error)}` });
    }
  }

  const joined = new Map<string, string>();
  for (const sourceId of ids) {
    try {
      joined.set(sourceId, readMeta(sourceId).text);
    } catch {
      /* live dry-run may lack nothing, offline always has text */
    }
  }
  for (const vendor of VENDORS) {
    if (flags.only && !vendor.sourceIds.includes(flags.only)) continue;
    const corpus = vendor.sourceIds.map((id) => joined.get(id) ?? "").join("\n");
    if (!corpus.includes(vendor.mustMention)) {
      issues.push({ level: "error", message: `${vendor.slug}: snapshot set does not contain ${JSON.stringify(vendor.mustMention)}` });
    }
    for (const fact of vendor.facts ?? []) {
      if (!corpus.includes(fact.quote)) {
        issues.push({ level: "error", message: `${vendor.slug}: snapshot set does not contain fact quote ${JSON.stringify(fact.quote)}` });
      }
    }
  }

  const approvals = loadApprovals();
  const packages: PackagePrice[] = [];
  const proposed: ApprovalFile["items"] = {};
  for (const row of drafts) {
    if (!row.draft) continue;
    const draft = row.draft;
    const id = `${draft.vendorSlug}--${draft.key}`;
    const print = fingerprint([draft.vendorSlug, row.source.sourceId, draft.key, draft.amount, draft.basis, row.source.sha256]);
    proposed[print] = { approvedAt: new Date().toISOString().slice(0, 10), note: "Matches the literal amount in the saved source file." };
    const signed = approvals.items[print];
    const reviewStatus: ReviewStatus = signed ? "approved" : "pending_review";
    packages.push({
      id,
      vendorSlug: draft.vendorSlug,
      key: draft.key,
      name: draft.name,
      nameZh: draft.nameZh,
      amount: draft.amount,
      currency: "MYR",
      unit: draft.unit,
      basis: draft.basis,
      fromPrice: draft.fromPrice,
      paxPerTable: draft.paxPerTable,
      minTables: draft.minTables,
      maxTables: draft.maxTables,
      minPax: draft.minPax,
      maxPax: draft.maxPax,
      inclusions: draft.inclusions,
      validFrom: draft.validFrom,
      validUntil: draft.validUntil,
      observedAt: row.source.fetchedAt.slice(0, 10),
      sourceId: row.source.sourceId,
      sourceUrl: row.source.url,
      snapshotSha: row.source.sha256,
      reviewStatus,
      reviewerNote: signed?.note,
      stale: draft.stale,
      staleReason: draft.staleReason,
      taxNote: draft.taxNote,
      notes: draft.notes,
      tags: draft.tags,
    });
  }

  if (flags.sign && !flags.dryRun) {
    const file: ApprovalFile = {
      reviewer: "initial-extraction",
      note: "Signed after the extractor matched each amount to a literal in the saved source. This is an extraction check, not the hotel confirming a quote. A changed file hash drops the approval.",
      items: proposed,
    };
    mkdirSync(dirname(approvalPath), { recursive: true });
    writeFileSync(approvalPath, JSON.stringify(file, null, 2));
    for (const pkg of packages) pkg.reviewStatus = "approved";
  }

  const publishedPackages = packages.filter((pkg) => pkg.reviewStatus === "approved");
  const catalog: Catalog = {
    generatedAt: new Date().toISOString(),
    asOf: new Date().toISOString().slice(0, 10),
    staleAfterMonths: STALE_AFTER_MONTHS,
    vendors: VENDORS.map((vendor) => {
      const { mustMention, ...published } = vendor;
      if (!mustMention) throw new Error(vendor.slug);
      return published;
    }),
    packages: flags.dryRun ? packages : publishedPackages,
    sources,
    skipped: SKIPPED,
    issues,
  };

  const errors = issues.filter((issue) => issue.level === "error");
  console.log(`sources ${sources.length}  packages ${packages.length}  approved ${publishedPackages.length}  errors ${errors.length}`);
  for (const pkg of packages) {
    const price = pkg.amount == null ? "on request" : `${pkg.fromPrice ? "from " : ""}MYR ${pkg.amount} ${pkg.basis} ${pkg.unit}`;
    console.log(`${pkg.stale ? "STALE" : "ok   "} ${pkg.reviewStatus.padEnd(15)} ${pkg.vendorSlug}  ${pkg.name}  ${price}`);
  }
  for (const issue of issues) console.log(`${issue.level.toUpperCase()} ${issue.message}`);

  if (flags.review) return;
  if (errors.length) {
    process.exitCode = 1;
    return;
  }
  if (flags.dryRun) return;

  const outJson = join(root, "data", "published.json");
  writeFileSync(outJson, JSON.stringify(catalog, null, 2));
  const dbPath = join(root, "data", "catalog.sqlite");
  const db = new DatabaseSync(dbPath);
  db.exec(`
    DROP TABLE IF EXISTS vendors;
    DROP TABLE IF EXISTS packages;
    DROP TABLE IF EXISTS sources;
    DROP TABLE IF EXISTS issues;
    CREATE TABLE vendors (slug TEXT PRIMARY KEY, category TEXT, area_slug TEXT, name TEXT, json TEXT NOT NULL);
    CREATE TABLE packages (id TEXT PRIMARY KEY, vendor_slug TEXT, amount REAL, basis TEXT, unit TEXT, review_status TEXT, stale INTEGER, json TEXT NOT NULL);
    CREATE TABLE sources (id TEXT PRIMARY KEY, url TEXT, fetched_at TEXT, sha256 TEXT);
    CREATE TABLE issues (level TEXT, message TEXT);
  `);
  const vendorInsert = db.prepare("INSERT INTO vendors (slug, category, area_slug, name, json) VALUES (?, ?, ?, ?, ?)");
  for (const vendor of catalog.vendors) vendorInsert.run(vendor.slug, vendor.category, vendor.areaSlug, vendor.name, JSON.stringify(vendor));
  const packageInsert = db.prepare("INSERT INTO packages (id, vendor_slug, amount, basis, unit, review_status, stale, json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  for (const pkg of packages) {
    packageInsert.run(pkg.id, pkg.vendorSlug, pkg.amount, pkg.basis, pkg.unit, pkg.reviewStatus, pkg.stale ? 1 : 0, JSON.stringify(pkg));
  }
  const sourceInsert = db.prepare("INSERT INTO sources (id, url, fetched_at, sha256) VALUES (?, ?, ?, ?)");
  for (const source of sources) sourceInsert.run(source.id, source.url, source.fetchedAt, source.sha256);
  const issueInsert = db.prepare("INSERT INTO issues (level, message) VALUES (?, ?)");
  for (const issue of issues) issueInsert.run(issue.level, issue.message);
  db.close();
  console.log(`wrote ${outJson} and data/catalog.sqlite (${statSync(dbPath).size} bytes)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
