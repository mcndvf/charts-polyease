import { readFile } from "node:fs/promises";
import { importCompanyFacts } from "../services/data/sec-edgar.mjs";

const args = process.argv.slice(2);
const usage = "Usage: node tools/sec_companyfacts.mjs COMPANYFACTS.json";

if (args.length === 1 && args[0] === "--help") {
  console.log(usage);
} else if (args.length !== 1) {
  console.error(usage);
  process.exitCode = 1;
} else {
  try {
    const text = await readFile(args[0], "utf8");
    const output = importCompanyFacts(text);
    process.stdout.write(JSON.stringify(output, null, 2) + "\n");
  } catch (error) {
    console.error("EDGAR import failed:", error.message);
    process.exitCode = 1;
  }
}
