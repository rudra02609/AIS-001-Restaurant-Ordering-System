import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const roots = ["src", "../tests/b_tests", "prisma", "scripts"];
const extraFiles = ["vitest.config.ts", "eslint.config.mjs"];
const skipDirs = new Set(["node_modules", "dist", "coverage", "migrations"]);
const extensions = new Set([".ts", ".mjs", ".js", ".prisma"]);

const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    if (skipDirs.has(entry)) continue;
    const fullPath = join(directory, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      walk(fullPath);
      continue;
    }
    const dot = entry.lastIndexOf(".");
    const extension = dot >= 0 ? entry.slice(dot) : "";
    if (extensions.has(extension)) files.push(fullPath);
  }
}

for (const root of roots) {
  try {
    walk(root);
  } catch {
    console.warn(`Skipping missing directory: ${root}`);
  }
}
for (const file of extraFiles) {
  try {
    statSync(file);
    files.push(file);
  } catch {
    console.warn(`Skipping missing file: ${file}`);
  }
}

const violations = [];
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const lines = raw.split(/\r?\n/);
  const count = raw.endsWith("\n") ? lines.length - 1 : lines.length;
  if (count > 150) violations.push({ file: relative(process.cwd(), file), count });
}

if (violations.length > 0) {
  console.error("Files exceeding the 150-line limit:");
  for (const violation of violations) console.error(`  ${violation.file}: ${violation.count} lines`);
  process.exit(1);
}

console.log(`Line-limit check passed for ${files.length} source files (max 150 lines each).`);
