import { describe, expect, it } from "vitest";
import { extractTextBatch } from "../../../core/engines/extraToolsEngine";
describe("batch-text-extract", () => {
  it("combines multiple text and HTML files cleanly", async () => {
    const res = await extractTextBatch([
      { name: "a.txt", bytes: new TextEncoder().encode("First note") },
      { name: "b.html", bytes: new TextEncoder().encode("<h1>Second</h1><script>bad()</script>") },
    ]);
    expect(res.fileCount).toBe(2);
    expect(res.combinedText).toContain("First note");
    expect(res.combinedText).not.toContain("bad()");
  });
  it("rejects empty file lists", async () => {
    await expect(extractTextBatch([])).rejects.toThrow();
  });
});
