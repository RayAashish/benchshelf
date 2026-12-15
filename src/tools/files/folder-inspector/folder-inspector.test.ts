import { describe, expect, it } from "vitest";
import { analyzeFileSizes } from "../../../core/engines/fileToolsEngine";
describe("folder-inspector", () => {
  it("counts empty files and totals across mixed extensions", () => {
    const res = analyzeFileSizes([
      { name: "empty.txt", bytes: new Uint8Array(0) },
      { name: "readme.md", bytes: new Uint8Array(50) },
    ]);
    expect(res.emptyCount).toBe(1);
    expect(res.totalFiles).toBe(2);
  });
});
