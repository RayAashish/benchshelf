import { describe, expect, it } from "vitest";
import { compareTwoFiles } from "../../../core/engines/fileToolsEngine";
describe("file-compare", () => {
  it("detects identical files and exact first differing offset", async () => {
    const a = new TextEncoder().encode("hello\nworld");
    const b = new TextEncoder().encode("hello\nworld");
    const c = new TextEncoder().encode("hello\nearth");
    expect((await compareTwoFiles(a, b)).identical).toBe(true);
    const diff = await compareTwoFiles(a, c);
    expect(diff.identical).toBe(false);
    expect(diff.firstDifferenceOffset).toBe(6);
  });
});
