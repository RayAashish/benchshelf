#!/usr/bin/env node
/**
 * Creates a new tool folder by copying src/tools/_template/.
 * Usage: pnpm new-tool <category> <slug>
 */
import fs from "node:fs";
import path from "node:path";

const VALID_CATEGORIES = new Set([
  "images",
  "pdf",
  "media",
  "data",
  "developer",
  "text",
  "design",
  "career",
  "files",
  "utilities",
  "business",
  "social",
  "security",
]);

const [, , category, slug] = process.argv;

if (!category || !slug) {
  console.error("Usage: pnpm new-tool <category> <slug>");
  process.exit(1);
}

if (!VALID_CATEGORIES.has(category)) {
  console.error(`Invalid category "${category}". Valid: ${[...VALID_CATEGORIES].join(", ")}`);
  process.exit(1);
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(`Invalid slug "${slug}". Use lowercase kebab-case (e.g. my-tool).`);
  process.exit(1);
}

const rootDir = process.cwd();
const templateDir = path.join(rootDir, "src", "tools", "_template");
const targetDir = path.join(rootDir, "src", "tools", category, slug);

if (fs.existsSync(targetDir)) {
  console.error(`Tool folder already exists: ${targetDir}`);
  process.exit(1);
}

const title = slug
  .split("-")
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(" ");

function render(content, adjustDepth = false) {
  let out = content
    .replaceAll("__SLUG__", slug)
    .replaceAll("__NAME__", title)
    .replaceAll("__CATEGORY__", category);
  if (adjustDepth) {
    out = out.replaceAll("../../core/", "../../../core/");
  }
  return out;
}

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(
  path.join(targetDir, "index.tsx"),
  render(fs.readFileSync(path.join(templateDir, "index.tsx"), "utf8"), true),
  "utf8"
);
fs.writeFileSync(
  path.join(targetDir, `${slug}.test.ts`),
  render(fs.readFileSync(path.join(templateDir, "template.test.ts"), "utf8")),
  "utf8"
);
fs.writeFileSync(
  path.join(targetDir, "README.md"),
  render(fs.readFileSync(path.join(templateDir, "README.md"), "utf8")),
  "utf8"
);

console.log(`Created ${path.relative(rootDir, targetDir)}`);
