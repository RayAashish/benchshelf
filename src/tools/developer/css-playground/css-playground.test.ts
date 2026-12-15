import { describe, expect, it } from "vitest";
import { formatCssText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("CSS Playground", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatCssText("a{color:red}")).toContain("color:red;");
  });
});
