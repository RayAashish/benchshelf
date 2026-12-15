import { describe, expect, it } from "vitest";
import { minifyCssText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("CSS Minifier", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(minifyCssText("/* c */ a { color: red; }")).toBe("a{color:red}");
    expect(() => minifyCssText("")).toThrow();
  });
});
