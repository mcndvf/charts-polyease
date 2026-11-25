import { checkEntitlement } from "../../public/data/registry.mjs";

export const SEC_SOURCE_ID = "sec-edgar";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requiredDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError("Expected a YYYY-MM-DD filing or reporting date");
  }
  const time = Date.parse(value);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) {
    throw new TypeError("Invalid filing or reporting date");
  }
  return value;
}

export function importCompanyFacts(text) {
  const local = checkEntitlement(SEC_SOURCE_ID, "localImport");
  if (!local.allowed) throw new Error("EDGAR local import denied");

  // JSON's numeric lexeme retains precision even when the parsed double rounds the value.
  const doc = JSON.parse(text, (key, value, context) =>
    key === "val" ? (typeof value === "number" ? context.source : null) : value);
  if (!isRecord(doc) || !/^\d{1,10}$/.test(String(doc.cik)) ||
      Number(doc.cik) === 0 || typeof doc.entityName !== "string" ||
      !doc.entityName.trim() || !isRecord(doc.facts)) {
    throw new TypeError("Expected an EDGAR Company Facts document");
  }

  const observations = [];
  for (const [taxonomy, concepts] of Object.entries(doc.facts)) {
    if (!isRecord(concepts)) throw new TypeError("Invalid Company Facts taxonomy");
    for (const [concept, definition] of Object.entries(concepts)) {
      if (!isRecord(definition?.units)) throw new TypeError("Invalid Company Facts units");
      for (const [unit, records] of Object.entries(definition.units)) {
        if (!unit.trim() || !Array.isArray(records)) throw new TypeError("Invalid Company Facts unit series");
        for (const record of records) {
          if (!isRecord(record) || typeof record.val !== "string" ||
              !/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(record.val) ||
              typeof record.accn !== "string" || !/^\d{10}-\d{2}-\d{6}$/.test(record.accn) ||
              typeof record.form !== "string" || !record.form.trim()) {
            throw new TypeError("Invalid Company Facts observation");
          }
          const publicationDate = requiredDate(record.filed);
          const periodEnd = requiredDate(record.end);
          const periodStart = record.start === undefined ? null : requiredDate(record.start);
          if (periodStart && periodStart > periodEnd) {
            throw new TypeError("Invalid Company Facts period order");
          }
          observations.push({
            taxonomy, concept, unit, value: record.val,
            publicationDate, periodStart, periodEnd,
            accession: record.accn, form: record.form,
            fiscalYear: record.fy ?? null, fiscalPeriod: record.fp ?? null, frame: record.frame ?? null,
          });
        }
      }
    }
  }
  if (!observations.length) throw new TypeError("No Company Facts observations found");

  const publicUse = checkEntitlement(SEC_SOURCE_ID, "serverPublic");
  return {
    schemaVersion: 1,
    sourceId: SEC_SOURCE_ID,
    dataset: "companyfacts",
    input: "local-file",
    verifiedProvenance: false,
    publicRedistribution: { status: publicUse.status, allowed: publicUse.allowed },
    publicationDateBasis: "SEC filed date (day precision)",
    cik: String(doc.cik).padStart(10, "0"),
    entityName: doc.entityName,
    observations,
  };
}
