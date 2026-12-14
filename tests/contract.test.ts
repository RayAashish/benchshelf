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
  tier: "v1" | "planned";
  sharesEngineWith: string | null;
}

const rootDir = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "tools-manifest.json"), "utf8")) as {
  total: number;
  v1Count: number;
  tools: ManifestEntry[];
};

describe("559-tool manifest contract", () => {
  it("loads all 559 tools into the registry", () => {
    const allDiscovered = getAllDiscoveredToolsIncludingPlanned();
    expect(manifest.tools).toHaveLength(559);
    expect(allDiscovered).toHaveLength(559);
  });

  it("hides planned tools from default registry and search", () => {
    const readyTools = getAllTools();
    expect(readyTools.every((t) => t.status === "ready")).toBe(true);
    expect(readyTools.length).toBeLessThanOrEqual(manifest.v1Count);

    const plannedEntry = manifest.tools.find((t) => t.tier === "planned")!;
    expect(getToolById(plannedEntry.slug)).toBeUndefined();
    expect(searchTools(plannedEntry.slug).some((t) => t.id === plannedEntry.slug)).toBe(false);

    // Visible when includePlanned is true
    expect(getToolById(plannedEntry.slug, { includePlanned: true })?.id).toBe(plannedEntry.slug);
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
