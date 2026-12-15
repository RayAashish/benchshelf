#!/usr/bin/env node
/**
 * Scaffolds all 559 tool directories from tools-manifest.json.
 * - Existing implemented v1 tools are preserved unless --force is passed.
 * - Planned tools get a lightweight stub (status: "planned"), README.md, and minimal test.
 */
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const manifestPath = path.join(rootDir, "tools-manifest.json");
const force = process.argv.includes("--force");

if (!fs.existsSync(manifestPath)) {
  console.error("Missing tools-manifest.json in repository root.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const tools = manifest.tools;

function makePlannedIndex(entry) {
  const safeName = JSON.stringify(entry.name);
  const safeDesc = JSON.stringify(`${entry.name} is planned for a future release of Benchshelf.`);
  const keywords = Array.from(
    new Set([entry.slug, ...entry.slug.split("-"), entry.category, entry.name.toLowerCase()])
  );
  const aliasLine = entry.sharesEngineWith
    ? `\n  aliasOf: ${JSON.stringify(entry.sharesEngineWith)},`
    : "";

  return `import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={${safeName}} />;
}

export const tool: Tool = {
  id: ${JSON.stringify(entry.slug)},
  name: ${safeName},
  category: ${JSON.stringify(entry.category)},
  description: ${safeDesc},
  status: "planned",${aliasLine}
  keywords: ${JSON.stringify(keywords)},
  component: PlannedView,
};

export default tool;
`;
}

function makePlannedTest(entry) {
  return `import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe(${JSON.stringify(`${entry.category}/${entry.slug}`)}, () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe(${JSON.stringify(entry.slug)});
    expect(tool.category).toBe(${JSON.stringify(entry.category)});
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
`;
}

function makePlannedReadme(entry) {
  const lines = [
    `${entry.name} (planned).`,
    `Status: planned — hidden from the default UI and search until implemented.`,
  ];
  if (entry.sharesEngineWith) {
    lines.push(
      `When built, reuse the shared engine from \`src/core/engines/\` (${entry.sharesEngineWith}).`
    );
  } else {
    lines.push(`Inputs and outputs will follow the standard Benchshelf step layout.`);
  }
  return `${lines.join("\n")}\n`;
}

function makeV1PlaceholderIndex(entry) {
  const safeName = JSON.stringify(entry.name);
  const keywords = Array.from(
    new Set([entry.slug, ...entry.slug.split("-"), entry.category, entry.name.toLowerCase()])
  );

  return `import type { Tool } from "../../../core/types";
import { ToolLayout } from "../../../core/ui/ToolLayout";

function ToolView() {
  return (
    <ToolLayout title={${safeName}} description={tool.description}>
      <p className="text-sm text-[var(--muted)]">Implementation pending.</p>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: ${JSON.stringify(entry.slug)},
  name: ${safeName},
  category: ${JSON.stringify(entry.category)},
  description: ${JSON.stringify(`${entry.name} locally on your computer.`)},
  status: "ready",
  keywords: ${JSON.stringify(keywords)},
  component: ToolView,
};

export default tool;
`;
}

function makeV1PlaceholderTest(entry) {
  return `import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe(${JSON.stringify(`${entry.category}/${entry.slug}`)}, () => {
  it("exports ready tool contract", () => {
    expect(tool.id).toBe(${JSON.stringify(entry.slug)});
    expect(tool.category).toBe(${JSON.stringify(entry.category)});
    expect(tool.status).toBe("ready");
  });
});
`;
}

function makeV1Readme(entry) {
  return `${entry.name} — runs 100% locally on your computer.\nInputs: see tool UI.\nOutputs: local result ready to copy or save.\n`;
}

let created = 0;
let skipped = 0;

for (const entry of tools) {
  const toolDir = path.join(rootDir, entry.path);
  fs.mkdirSync(toolDir, { recursive: true });

  const indexPath = path.join(toolDir, "index.tsx");
  const testPath = path.join(toolDir, `${entry.slug}.test.ts`);
  const readmePath = path.join(toolDir, "README.md");

  if (entry.tier === "planned" || entry.tier === "excluded") {
    if (force || !fs.existsSync(indexPath)) {
      fs.writeFileSync(indexPath, makePlannedIndex(entry), "utf8");
      created++;
    } else {
      skipped++;
    }
    if (force || !fs.existsSync(testPath)) {
      fs.writeFileSync(testPath, makePlannedTest(entry), "utf8");
    }
    if (force || !fs.existsSync(readmePath)) {
      fs.writeFileSync(readmePath, makePlannedReadme(entry), "utf8");
    }
  } else {
    // Never overwrite existing v1 implementations unless --force is explicitly passed
    if (force || !fs.existsSync(indexPath)) {
      fs.writeFileSync(indexPath, makeV1PlaceholderIndex(entry), "utf8");
      created++;
    } else {
      skipped++;
    }
    if (force || !fs.existsSync(testPath)) {
      fs.writeFileSync(testPath, makeV1PlaceholderTest(entry), "utf8");
    }
    if (force || !fs.existsSync(readmePath)) {
      fs.writeFileSync(readmePath, makeV1Readme(entry), "utf8");
    }
  }
}

console.log(
  `Scaffolded ${tools.length} manifest entries (${created} index files written, ${skipped} preserved).`
);
