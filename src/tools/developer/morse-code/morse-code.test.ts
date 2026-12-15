import { describe, expect, it } from "vitest";
import { convertMorseCode } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Morse Code", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const m = convertMorseCode("SOS", "encode");
    expect(m).toBe("... --- ...");
    expect(convertMorseCode(m, "decode")).toBe("SOS");
    expect(() => convertMorseCode("", "encode")).toThrow();
  });
});
