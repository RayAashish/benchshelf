import { describe, expect, it } from "vitest";
import { computeSriHashes } from "../../../core/engines/extraToolsEngine";
describe("sri-hash-generator", () => {
  it("generates base64 SRI sha256/384/512 strings", async () => {
    const res = await computeSriHashes(new TextEncoder().encode("console.log(1);"));
    expect(res.sha384.startsWith("sha384-")).toBe(true);
    expect(res.htmlTag).toContain('integrity="sha384-');
  });
});
