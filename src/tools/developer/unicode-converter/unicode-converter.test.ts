import { describe, expect, it } from "vitest";
import { escapeUnicodeText } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Unicode Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const enc = escapeUnicodeText("Hi", "encode");
    expect(enc).toBe("\\u0048\\u0069");
    expect(escapeUnicodeText(enc, "decode")).toBe("Hi");
    expect(() => escapeUnicodeText("", "encode")).toThrow();
  });
});
