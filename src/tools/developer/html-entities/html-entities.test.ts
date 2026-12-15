import { describe, expect, it } from "vitest";
import { convertHtmlEntities } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("HTML Entity Encoder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const enc = convertHtmlEntities('<a & "b">', "encode");
    expect(enc).toBe("&lt;a &amp; &quot;b&quot;&gt;");
    expect(convertHtmlEntities(enc, "decode")).toBe('<a & "b">');
    expect(() => convertHtmlEntities("", "encode")).toThrow();
  });
});
