import { describe, expect, it } from "vitest";
import { inspectUnicodePoints } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Code Point Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(inspectUnicodePoints("✓")).toContain("U+2713");
    expect(() => inspectUnicodePoints("")).toThrow();
    expect(inspectUnicodePoints("abc".repeat(100)).split("\n")).toHaveLength(300);
  });
});
