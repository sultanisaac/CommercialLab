import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const TARGET_DIRS = ["components", "app"];
const EXTENSIONS = new Set([".ts", ".tsx"]);

// Flag raw internal href="/..." on <Link or <a elements that bypass LocalizedLink
// Allow /api/, /id/, /en/, /images/, /downloads/, /favicon, /robots, /sitemap, #anchors, mailto:, tel:, http
const RAW_HREF_REGEX = /<(?:Link|a)\b[^>]*\bhref=(["'])(\/(?!api\/|id(?:\/|$|\?|#)|en(?:\/|$|\?|#)|images\/|downloads\/|favicon|robots|sitemap)[^"']*)\1/g;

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
  const issues: string[] = [];

  for (const dir of TARGET_DIRS) {
    const files = walk(path.join(ROOT, dir));
    for (const file of files) {
      if (file.endsWith("LocalizedLink.tsx")) continue;
      const content = fs.readFileSync(file, "utf8");
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        RAW_HREF_REGEX.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = RAW_HREF_REGEX.exec(line)) !== null) {
          issues.push(`${path.relative(ROOT, file)}:${idx + 1} raw internal href="${match[2]}"`);
        }
      });
    }
  }

  if (issues.length > 0) {
    console.error("Localized link check failed. Use LocalizedLink for internal routes:");
    for (const issue of issues) {
      console.error(`  ${issue}`);
    }
    process.exit(1);
  }

  console.log("Localized link check passed: all internal routes are localized.");
}

run();

