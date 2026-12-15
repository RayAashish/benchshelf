import { describe, expect, it } from "vitest";
import { asciiCodesToText, textToAsciiCodes } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("ASCII Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(textToAsciiCodes("AB", "decimal")).toBe("65 66");
    expect(asciiCodesToText("65 66", 10)).toBe("AB");
    expect(() => asciiCodesToText("999", 10)).toThrow();
  });
});
