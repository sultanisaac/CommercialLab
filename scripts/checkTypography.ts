import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const TARGET_DIRS = ["dictionaries", "data", "components", "app"];
const EXTENSIONS = new Set([".ts", ".tsx", ".json", ".mdx", ".md"]);

const EM_DASH = "\u2014";
const EN_DASH = "\u2013";

interface Violation {
  file: string;
  line: number;
  char: string;
  snippet: string;
}

function walk(dir: string, files: string[] = []): string[] {
  if (!fs.existsSync(dir)) return files;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      walk(full, files);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(full);
    }
  }
  return files;
}

function run(): void {
  const violations: Violation[] = [];

  for (const dir of TARGET_DIRS) {
    const files = walk(path.join(ROOT, dir));
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (line.includes(EM_DASH)) {
          violations.push({
            file: path.relative(ROOT, file),
            line: idx + 1,
            char: "EM DASH (U+2014)",
            snippet: line.trim().slice(0, 120),
          });
        }
        if (line.includes(EN_DASH)) {
          violations.push({
            file: path.relative(ROOT, file),
            line: idx + 1,
            char: "EN DASH (U+2013)",
            snippet: line.trim().slice(0, 120),
          });
        }
      });
    }
  }

  if (violations.length > 0) {
    console.error("Typography check failed. Forbidden dash characters found:");
    for (const v of violations) {
      console.error(`  ${v.file}:${v.line} [${v.char}] ${v.snippet}`);
    }
    process.exit(1);
  }

  console.log("Typography check passed: 0 em dashes or en dashes found.");
}

run();

