import { describe, expect, it } from "vitest";
import { buildCssGridCode } from "../../../core/engines/extraToolsEngine";
describe("css-grid-generator", () => {
  it("generates minmax(0, 1fr) CSS Grid layout code", () => {
    const css = buildCssGridCode(3, 2, 16);
    expect(css).toContain("grid-template-columns: repeat(3, minmax(0, 1fr));");
    expect(css).toContain("gap: 16px;");
  });
});
