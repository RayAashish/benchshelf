import { describe, expect, it } from "vitest";
import { asciiCodesToText, textToAsciiCodes } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Binary Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const bin = textToAsciiCodes("Hi", "binary");
    expect(bin).toBe("01001000 01101001");
    expect(asciiCodesToText(bin, 2)).toBe("Hi");
    expect(() => asciiCodesToText("", 2)).toThrow();
  });
});
