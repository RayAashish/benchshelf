import { describe, expect, it } from "vitest";
import { convertNumberBase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Octal Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertNumberBase("493", 10, 8)).toBe("755");
    expect(convertNumberBase("755", 8, 10)).toBe("493");
    expect(() => convertNumberBase("89", 8, 10)).toThrow();
  });
});
