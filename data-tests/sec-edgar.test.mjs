import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { importCompanyFacts } from "../services/data/sec-edgar.mjs";

const fixture = `{
  "cik": 123,
  "entityName": "Example Fixture",
  "facts": {"us-gaap": {"FixtureConcept": {"units": {
    "USD": [
      {"start":"2025-01-01","end":"2025-12-31","val":9007199254740993,
       "accn":"0000000123-26-000001","fy":2025,"fp":"FY","form":"10-K","filed":"2026-02-05"},
      {"end":"2025-12-31","val":21.50,"accn":"0000000123-26-000002",
       "form":"10-K/A","filed":"2026-04-29"}
    ],
    "USD/shares": [
      {"end":"2025-12-31","val":-1.5e-2,"accn":"0000000123-26-000001","form":"10-K","filed":"2026-02-05"}
    ]
  }}}}
}`;

test("preserves filing date, distinct units, precision and restatements", () => {
  const result = importCompanyFacts(fixture);
  assert.equal(result.cik, "0000000123");
  assert.equal(result.sourceId, "sec-edgar");
  assert.equal(result.verifiedProvenance, false);
  assert.deepEqual(result.publicRedistribution, { status: "unknown", allowed: false });
  assert.deepEqual(result.observations.map(row => [row.publicationDate, row.unit, row.value, row.form]), [
    ["2026-02-05", "USD", "9007199254740993", "10-K"],
    ["2026-04-29", "USD", "21.50", "10-K/A"],
    ["2026-02-05", "USD/shares", "-1.5e-2", "10-K"],
  ]);
  assert.equal(result.observations[0].periodStart, "2025-01-01");
  assert.equal(result.observations[1].periodStart, null);
  assert.equal(result.observations[1].accession, "0000000123-26-000002");
});

test("rejects malformed facts or missing filing dates", () => {
  assert.throws(() => importCompanyFacts("{}"), /Company Facts document/);
  assert.throws(() => importCompanyFacts(fixture.replace("2026-02-05", "2026-02-30")), /Invalid filing/);
  assert.throws(() => importCompanyFacts(fixture.replace(',"filed":"2026-02-05"', "")), /YYYY-MM-DD/);
  assert.throws(() => importCompanyFacts(fixture.replace("9007199254740993", '"9007199254740993"')), /Invalid Company Facts observation/);
});

test("CLI reads a local file and emits private-use output to stdout", () => {
  const root = mkdtempSync(join(tmpdir(), "edgar-fixture-"));
  try {
    const path = join(root, "fixture.json");
    writeFileSync(path, fixture);
    const cli = fileURLToPath(new URL("../tools/sec_companyfacts.mjs", import.meta.url));
    const result = spawnSync(process.execPath, [cli, path], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), importCompanyFacts(fixture));
    const invalid = spawnSync(process.execPath, [cli, join(root, "missing.json")], { encoding: "utf8" });
    assert.equal(invalid.status, 1);
    assert.equal(invalid.stdout, "");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
