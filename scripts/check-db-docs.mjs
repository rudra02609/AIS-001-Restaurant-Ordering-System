import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const schemaDir = "backend/prisma/schema";
const docsFile = "docs/DATABASE.md";

const docs = readFileSync(docsFile, "utf8");
const modelNames = [];

for (const file of readdirSync(schemaDir)) {
  if (!file.endsWith(".prisma")) continue;
  const content = readFileSync(join(schemaDir, file), "utf8");
  for (const match of content.matchAll(/^model\s+(\w+)\s*\{/gm)) {
    modelNames.push(match[1]);
  }
}

const missing = modelNames.filter((name) => !docs.includes(`\`${name}\``));

if (missing.length > 0) {
  console.error(`${docsFile} is out of date with ${schemaDir}.`);
  console.error("Missing (or renamed) model(s) not documented:");
  for (const name of missing) console.error(`  - ${name}`);
  console.error(`\nUpdate ${docsFile} to match the current schema and retry.`);
  process.exit(1);
}

console.log(`${docsFile} covers all ${modelNames.length} models in ${schemaDir}.`);
