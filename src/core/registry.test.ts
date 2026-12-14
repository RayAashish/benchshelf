import { describe, expect, it } from "vitest";
import {
  getAllTools,
  getToolsByCategories,
  getToolsByCategory,
  getToolsForExtension,
  searchTools,
} from "./registry";

describe("tool registry", () => {
  it("excludes planned tools by default and includes them with includePlanned", () => {
    const ready = getAllTools();
    const withPlanned = getAllTools({ includePlanned: true });
    expect(ready.length).toBe(50);
    expect(withPlanned.length).toBe(559);
    expect(ready.every((t) => t.status === "ready")).toBe(true);
  });

  it("filters by single and multiple categories", () => {
    const pdfs = getToolsByCategory("pdf");
    expect(pdfs.every((t) => t.category === "pdf")).toBe(true);

    const devAndData = getToolsByCategories(["developer", "data"]);
    expect(devAndData.every((t) => t.category === "developer" || t.category === "data")).toBe(true);
  });

  it("finds tools by search query across name, category, and keywords", () => {
    const results = searchTools("json");
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((t) => t.id === "json-formatter")).toBe(true);
  });

  it("handles extension lookup cleanly", () => {
    const all = getToolsForExtension(".png", { includePlanned: true });
    expect(Array.isArray(all)).toBe(true);
  });
});
