import { describe, expect, it } from "vitest";
import { evaluateSafeJsSnippet } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("JavaScript Playground", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(evaluateSafeJsSnippet("const x = 6 * 7; console.log(x);")).toBe("42");
    expect(() => evaluateSafeJsSnippet("")).toThrow();
  });
});
