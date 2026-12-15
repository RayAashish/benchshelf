import { describe, expect, it } from "vitest";
import {
  getAllTools,
  getToolsByCategories,
  getToolsByCategory,
  getToolsForExtension,
  resolvePrimaryToolId,
  searchTools,
} from "./registry";

describe("tool registry", () => {
  it("excludes planned, alias, and excluded tools by default and includes planned with includePlanned", () => {
    const ready = getAllTools();
    const withPlanned = getAllTools({ includePlanned: true });
    expect(ready.length).toBe(60);
    expect(withPlanned.length).toBe(555);
    expect(ready.every((t) => t.status === "ready" && !t.aliasOf)).toBe(true);
    expect(withPlanned.some((t) => t.id === "http-client")).toBe(false);
    expect(resolvePrimaryToolId("qr-generator")).toBe("qr");
    expect(resolvePrimaryToolId("timestamp-converter")).toBe("timestamp");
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
