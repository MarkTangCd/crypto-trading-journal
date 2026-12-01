import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = join(__dirname, "..");
const tmpDir = join(repoRoot, ".tmp");
const dbPaths: string[] = [];

function runNodeEval(script: string, databaseUrl: string): string {
  const escapedScript = script.split('"').join('\\"');
  return execSync(
    `node --experimental-sqlite --input-type=module --import tsx --eval "${escapedScript}"`,
    {
      cwd: repoRoot,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: "utf-8",
    }
  );
}

// Each case gets a fresh migrated database; `db`, `check`, `doc(...)`,
// `create(...)`, `image(...)` and `throws(...)` are in scope for the case
// body. User 1 is the anonymous user; user 2 stands in for a foreign owner.
function runCase(name: string, body: string): string {
  const dbPath = join(tmpDir, `ltar-db-${name}.sqlite`);
  if (existsSync(dbPath)) rmSync(dbPath);
  dbPaths.push(dbPath);

  const script = `
const db = await import("./server/db.ts");
await db.getOrCreateAnonymousUser();
const check = (cond, label, value) => {
  if (!cond) throw new Error(label + ":" + JSON.stringify(value));
};
const doc = text => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const create = async (market, tradingDay, userId = 1) =>
  (await db.createLtarRecord(userId, market, tradingDay)).id;
const image = async (ownerKind, ownerId, sha256 = "aa", userId = 1) => (await
  db.insertImage({ userId, ownerKind, ownerId, sha256, mime: "image/png", size: 1, bytes: Buffer.from([1]) })).id;
const throws = async fn => {
  try {
    await fn();
  } catch {
    return true;
  }
  return false;
};
${body}
db.closeDb();
console.log("ok");
`;
  return runNodeEval(script, dbPath);
}

beforeAll(() => {
  if (!existsSync(tmpDir)) mkdirSync(tmpDir, { recursive: true });
});

afterAll(() => {
  for (const dbPath of dbPaths) {
    if (existsSync(dbPath)) rmSync(dbPath);
  }
});

describe("plugin settings db helpers (integration)", () => {
  it("defaults to none and toggles idempotently", () => {
    const output = runCase(
      "plugins",
      `
check((await db.getPluginSettings(1)).length === 0, "default empty", null);
check(JSON.stringify(await db.setPluginEnabled(1, "ltar", true)) === '["ltar"]', "enable", null);
check(JSON.stringify(await db.setPluginEnabled(1, "ltar", true)) === '["ltar"]', "enable twice", null);
check(JSON.stringify(await db.getPluginSettings(1)) === '["ltar"]', "read back", null);
check((await db.getPluginSettings(2)).length === 0, "other user untouched", null);
check((await db.setPluginEnabled(1, "ltar", false)).length === 0, "disable", null);
check((await db.setPluginEnabled(1, "ltar", false)).length === 0, "disable twice", null);
check((await db.getPluginSettings(1)).length === 0, "read back off", null);
`
    );
    expect(output).toContain("ok");
  });
});

describe("ltar db helpers (integration)", () => {
  it("creates one record per market and trading day", () => {
    const output = runCase(
      "create",
      `
const created = await db.createLtarRecord(1, "ES", "2026-12-01");
check(created.existed === false, "new", created);
const again = await db.createLtarRecord(1, "ES", "2026-12-01");
check(again.existed === true && again.id === created.id, "existing id", again);
check((await db.createLtarRecord(1, "NQ", "2026-12-01")).existed === false, "other market", null);
check((await db.createLtarRecord(2, "ES", "2026-12-01")).existed === false, "other user", null);
check(await db.findLtarRecord(1, "ES", "2026-12-01") === created.id, "find", null);
check(await db.findLtarRecord(1, "ES", "2026-12-02") === undefined, "find miss", null);

const row = await db.getLtarRecordRow(1, created.id);
check(row.market === "ES" && row.tradingDay === "2026-12-01", "pair", row);
check(row.overallIntent === null && row.expectation === null && row.expectationVerdict === null, "nullable fields empty", row);
check(row.chartImageIds.length === 0, "empty chart slot", row);
check(await db.countLtarRecords(1) === 2 && await db.countLtarRecords(2) === 1, "counts", null);
`
    );
    expect(output).toContain("ok");
  });

  it("updates fields and throws on a duplicate pair", () => {
    const output = runCase(
      "update",
      `
const a = await create("ES", "2026-12-01");
const b = await create("ES", "2026-12-02");
const before = (await db.getLtarRecordRow(1, a)).updatedAt.getTime();
await new Promise(resolve => setTimeout(resolve, 5));
const updatedAt = await db.updateLtarRecord(1, a, {
  rotationFactor: "buyer", rotationFactorValue: -3, overallIntent: "higher",
  dayVolume: 1.5, vah: 10.5, poc: 10, val: 9.5, expectation: doc("break up"),
  expectationVerdict: "partial",
});
check(updatedAt.getTime() > before, "updatedAt bumped", updatedAt);
const row = await db.getLtarRecordRow(1, a);
check(row.rotationFactor === "buyer" && row.rotationFactorValue === -3 && row.vah === 10.5, "values stored", row);
check(row.expectation.content[0].content[0].text === "break up", "rich text stored", row.expectation);
await db.updateLtarRecord(1, a, { overallIntent: null });
check((await db.getLtarRecordRow(1, a)).overallIntent === null, "cleared to null", null);

check(await throws(() => db.updateLtarRecord(1, b, { tradingDay: "2026-12-01" })), "duplicate pair throws", null);
check((await db.getLtarRecordRow(1, b)).tradingDay === "2026-12-02", "unchanged after throw", null);
check((await db.updateLtarRecord(2, a, { tails: "seller" })) === undefined, "foreign update", null);
check((await db.getLtarRecordRow(1, a)).tails === null, "foreign update wrote nothing", null);
check((await db.getLtarRecordRow(2, a)) === undefined, "foreign row", null);
`
    );
    expect(output).toContain("ok");
  });

  it("finds the previous record across gaps, markets and deletes", () => {
    const output = runCase(
      "previous",
      `
const d1 = await create("ES", "2026-11-26");
const d2 = await create("ES", "2026-11-27");
await create("NQ", "2026-11-30");
await create("ES", "2026-12-01");
await create("ES", "2026-11-28", 2);
await db.updateLtarRecord(1, d2, { expectation: doc("higher open"), expectationVerdict: "failed" });

const prev = await db.getPreviousLtarRecord(1, "ES", "2026-12-01");
check(prev.id === d2 && prev.tradingDay === "2026-11-27", "skips the gap and NQ", prev);
check(prev.expectationVerdict === "failed" && prev.expectation.type === "doc", "carries expectation", prev);
check((await db.getPreviousLtarRecord(1, "ES", "2026-11-26")) === undefined, "none before first", null);
check((await db.getPreviousLtarRecord(1, "NQ", "2026-11-30")) === undefined, "none for NQ", null);

check(await db.deleteLtarRecord(1, d2), "delete", null);
check((await db.getPreviousLtarRecord(1, "ES", "2026-12-01")).id === d1, "falls back after delete", null);
`
    );
    expect(output).toContain("ok");
  });

  it("lists, filters, searches and summarises", () => {
    const output = runCase(
      "list",
      `
const a = await create("ES", "2026-11-30");
const b = await create("NQ", "2026-12-01");
const c = await create("ES", "2026-12-01");
const d = await create("ES", "2026-11-29");
await create("ES", "2026-12-02", 2);
await db.updateLtarRecord(1, a, { expectationVerdict: "fulfilled", intentComment: doc("Tails at the low") });
await db.updateLtarRecord(1, b, { expectationVerdict: "failed", performanceComment: doc("thin volume") });
await db.updateLtarRecord(1, c, { expectationVerdict: "partial", expectation: doc("balance, TAILS likely") });
await db.updateLtarRecord(1, d, { vaPosition: "overlap_higher" });

const all = await db.listLtarRecords(1, {});
check(all.rows.map(r => r.id).join(",") === [c, b, a, d].join(","), "newest day first, id desc on ties", all.rows);
check(!("expectation" in all.rows[0]), "rows drop rich text", all.rows[0]);
check(all.rows[3].vaPosition === "overlap_higher", "list columns", all.rows[3]);
check(JSON.stringify(all.summary) === JSON.stringify({ verified: 3, fulfilled: 1, partial: 1, failed: 1 }), "summary", all.summary);

const es = await db.listLtarRecords(1, { market: "ES" });
check(es.rows.map(r => r.id).join(",") === [c, a, d].join(","), "market filter", es.rows);
check(es.summary.verified === 2 && es.summary.failed === 0, "summary follows filter", es.summary);

const tails = await db.listLtarRecords(1, { q: "  tails " });
check(tails.rows.map(r => r.id).join(",") === [c, a].join(","), "keyword over rich text, case-insensitive", tails.rows);
check(tails.summary.verified === 2 && tails.summary.fulfilled === 1, "summary follows search", tails.summary);
check((await db.listLtarRecords(1, { q: "ES" })).rows.length === 0, "market is not searched", null);
check((await db.listLtarRecords(1, { q: "   " })).rows.length === 4, "blank q ignored", null);
check((await db.listLtarRecords(1, { market: "ES", q: "volume" })).rows.length === 0, "filters combine", null);
check((await db.listLtarRecords(2, {})).rows.length === 1, "user scoped", null);

check((await db.listLtarMarkets(1)).join(",") === "ES,NQ", "markets by latest day, then name", null);
await create("NQ", "2026-12-03");
check((await db.listLtarMarkets(1)).join(",") === "NQ,ES", "latest market first", null);
check((await db.listLtarMarkets(2)).join(",") === "ES", "markets user scoped", null);
`
    );
    expect(output).toContain("ok");
  });

  it("keeps an ordered chart slot and deletes with its images", () => {
    const output = runCase(
      "images",
      `
const a = await create("ES", "2026-12-01");
const b = await create("ES", "2026-12-02");
const i1 = await image("ltar_record", a, "s1");
const i2 = await image("ltar_record", a, "s2");
const other = await image("ltar_record", b, "s3");
const plan = await image("plan", a, "s4");

check((await db.addLtarChartImage(1, a, i2)).join(",") === String(i2), "add", null);
check((await db.addLtarChartImage(1, a, i1)).join(",") === [i2, i1].join(","), "append order", null);
check((await db.addLtarChartImage(1, a, i1)).join(",") === [i2, i1].join(","), "add no-op", null);
check((await db.removeLtarChartImage(1, a, i2)).join(",") === String(i1), "remove", null);
check((await db.removeLtarChartImage(1, a, i2)).join(",") === String(i1), "remove no-op", null);
check((await db.getImage(1, i2)) !== undefined, "removed image row stays", null);
check((await db.addLtarChartImage(2, a, i2)) === undefined, "foreign add", null);
check((await db.removeLtarChartImage(1, 9999, i1)) === undefined, "unknown record", null);

check((await db.deleteLtarRecord(2, a)) === false, "foreign delete", null);
check((await db.deleteLtarRecord(1, a)) === true, "delete", null);
check((await db.getLtarRecordRow(1, a)) === undefined, "row gone", null);
check((await db.getImage(1, i1)) === undefined && (await db.getImage(1, i2)) === undefined, "own images gone", null);
check((await db.getImage(1, other)) !== undefined, "other record's image kept", null);
check((await db.getImage(1, plan)) !== undefined, "other owner kind kept", null);
check((await db.deleteLtarRecord(1, a)) === false, "second delete", null);
`
    );
    expect(output).toContain("ok");
  });
});
