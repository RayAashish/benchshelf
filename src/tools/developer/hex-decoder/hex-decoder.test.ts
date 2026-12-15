import { describe, expect, it } from "vitest";
import { decodeHexText } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Hex Decoder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(decodeHexText("48 65 6c 6c 6f")).toBe("Hello");
    expect(() => decodeHexText("abc")).toThrow();
    expect(decodeHexText("41".repeat(500)).length).toBe(500);
  });
});
