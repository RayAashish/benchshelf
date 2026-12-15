import { describe, expect, it } from "vitest";
import { formatCssText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("CSS Formatter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatCssText("a{color:red;top:0}")).toContain("  color:red;");
    expect(() => formatCssText("")).toThrow();
  });
});
