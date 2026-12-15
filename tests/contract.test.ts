import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getAllDiscoveredToolsIncludingPlanned,
  getAllTools,
  getToolById,
  searchTools,
} from "../src/core/registry";

interface ManifestEntry {
  category: string;
  slug: string;
  name: string;
  path: string;
  tier: "v1" | "v2" | "ready" | "planned" | "extra" | "excluded";
  sharesEngineWith: string | null;
}

const rootDir = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "tools-manifest.json"), "utf8")) as {
  total: number;
  v1Count: number;
  v2Count?: number;
  readyCount: number;
  tools: ManifestEntry[];
};

describe("manifest contract", () => {
  it("loads all manifest tools into the registry", () => {
    const allDiscovered = getAllDiscoveredToolsIncludingPlanned();
    expect(manifest.total).toBeGreaterThanOrEqual(569);
    expect(manifest.tools).toHaveLength(manifest.total);
    expect(allDiscovered).toHaveLength(manifest.total);

    const extras = manifest.tools.filter((t) => t.tier === "extra");
    expect(extras.length).toBeLessThanOrEqual(30);
    if (extras.length > 0) {
      const additionsMd = fs.readFileSync(path.join(rootDir, "docs", "ADDITIONS.md"), "utf8");
      for (const extra of extras) {
        expect(additionsMd, `Missing ${extra.slug} in docs/ADDITIONS.md`).toContain(extra.slug);
      }
    }
  });

  it("hides planned, alias, and excluded tools from default registry and enforces required guides", () => {
    const readyTools = getAllTools();
    expect(readyTools.every((t) => t.status === "ready" && !t.aliasOf)).toBe(true);
    expect(readyTools.length).toBe(manifest.readyCount);

    for (const readyTool of readyTools) {
      expect(readyTool.guide, `Tool ${readyTool.id} is missing guide`).toBeDefined();
      expect(readyTool.guide!.whatItDoes.trim().length).toBeGreaterThan(10);
      expect(readyTool.guide!.steps.length).toBeGreaterThanOrEqual(2);
      expect(readyTool.guide!.tips.length).toBeGreaterThanOrEqual(1);
      expect(readyTool.guide!.goodToKnow.trim().length).toBeGreaterThan(10);
    }

    const withPlanned = getAllTools({ includePlanned: true });
    expect(withPlanned.every((t) => !t.aliasOf && t.status !== "excluded")).toBe(true);

    const aliasEntry = manifest.tools.find((t) => Boolean(t.sharesEngineWith));
    expect(aliasEntry).toBeDefined();
    if (aliasEntry) {
      expect(readyTools.some((t) => t.id === aliasEntry.slug)).toBe(false);
    }

    const excludedEntry = manifest.tools.find((t) => t.tier === "excluded");
    expect(excludedEntry).toBeDefined();
    if (excludedEntry) {
      expect(withPlanned.some((t) => t.id === excludedEntry.slug)).toBe(false);
    }

    const plannedEntry = manifest.tools.find((t) => t.tier === "planned" && !t.sharesEngineWith);
    if (plannedEntry) {
      expect(getToolById(plannedEntry.slug)).toBeUndefined();
      expect(searchTools(plannedEntry.slug).some((t) => t.id === plannedEntry.slug)).toBe(false);

      // Visible when includePlanned is true
      expect(getToolById(plannedEntry.slug, { includePlanned: true })?.id).toBe(plannedEntry.slug);
    }
  });

  it("verifies every manifest entry folder, files, id, category, and README", () => {
    const byId = new Map(getAllDiscoveredToolsIncludingPlanned().map((t) => [t.id, t]));

    for (const entry of manifest.tools) {
      const folderPath = path.join(rootDir, entry.path);
      expect(fs.existsSync(folderPath), `Missing folder ${entry.path}`).toBe(true);
      expect(
        fs.existsSync(path.join(folderPath, "index.tsx")),
        `Missing index.tsx in ${entry.path}`
      ).toBe(true);
      expect(
        fs.existsSync(path.join(folderPath, `${entry.slug}.test.ts`)),
        `Missing ${entry.slug}.test.ts in ${entry.path}`
      ).toBe(true);

      const readmePath = path.join(folderPath, "README.md");
      expect(fs.existsSync(readmePath), `Missing README.md in ${entry.path}`).toBe(true);
      const readmeLines = fs.readFileSync(readmePath, "utf8").trim().split("\n").filter(Boolean);
      expect(readmeLines.length).toBeGreaterThanOrEqual(2);
      expect(readmeLines.length).toBeLessThanOrEqual(5);

      if (entry.sharesEngineWith) {
        const readmeText = readmeLines.join(" ");
        expect(
          readmeText.includes(entry.sharesEngineWith),
          `README for ${entry.slug} should mention sharesEngineWith (${entry.sharesEngineWith})`
        ).toBe(true);
      }

      const registered = byId.get(entry.slug);
      expect(registered, `Tool ${entry.slug} not registered`).toBeDefined();
      expect(registered?.id).toBe(entry.slug);
      expect(registered?.category).toBe(entry.category);
      expect(path.basename(folderPath)).toBe(entry.slug);
      expect(path.basename(path.dirname(folderPath))).toBe(entry.category);

      if (entry.tier === "planned") {
        expect(registered?.status).toBe("planned");
      }
    }
  });
});
