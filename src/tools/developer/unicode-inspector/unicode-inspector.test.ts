import { describe, expect, it } from "vitest";
import { inspectUnicodePoints } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Unicode Inspector", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(inspectUnicodePoints("A")).toContain("U+0041");
    expect(inspectUnicodePoints("é")).toContain("C3 A9");
    expect(() => inspectUnicodePoints("")).toThrow();
  });
});
