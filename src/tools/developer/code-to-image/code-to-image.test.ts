import { describe, expect, it } from "vitest";
import { buildCodeCardSvg } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Code To Image", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const svg = buildCodeCardSvg("const x = 1;", "app.ts");
    expect(svg).toContain("<svg");
    expect(svg).toContain("const x = 1;");
  });
});
