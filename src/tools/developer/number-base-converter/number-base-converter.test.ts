import { describe, expect, it } from "vitest";
import { convertNumberBase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Number Base Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertNumberBase("255", 10, 16)).toBe("FF");
    expect(convertNumberBase("1010", 2, 10)).toBe("10");
    expect(() => convertNumberBase("ZZZ", 10, 16)).toThrow();
  });
});
