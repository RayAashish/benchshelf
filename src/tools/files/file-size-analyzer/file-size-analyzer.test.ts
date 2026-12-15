import { describe, expect, it } from "vitest";
import { analyzeFileSizes } from "../../../core/engines/fileToolsEngine";
describe("file-size-analyzer", () => {
  it("sorts largest files and computes extension percentage shares", () => {
    const res = analyzeFileSizes([
      { name: "small.txt", bytes: new Uint8Array(10) },
      { name: "big.jpg", bytes: new Uint8Array(90) },
    ]);
    expect(res.totalBytes).toBe(100);
    expect(res.largestFiles[0].name).toBe("big.jpg");
    expect(res.byExtension[0].sharePercent).toBe(90);
  });
});
