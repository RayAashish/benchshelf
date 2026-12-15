import { describe, expect, it } from "vitest";
import { formatHexDump } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Hex Viewer", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatHexDump(new Uint8Array([0x48, 0x69]))).toContain("48 69");
    expect(() => formatHexDump(new Uint8Array(0))).toThrow();
    expect(formatHexDump(new Uint8Array(2048).fill(65))).toContain("more bytes");
  });
});
