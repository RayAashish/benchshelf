import { describe, expect, it } from "vitest";
import { calculateDisplayDpi } from "../../../core/engines/designEngine";
describe("dpi-calculator", () => {
  it("calculates Retina PPI and 300 DPI print size", () => {
    const res = calculateDisplayDpi({
      widthPx: 3000,
      heightPx: 2000,
      diagonalIn: 14,
      printDpi: 300,
    });
    expect(res.aspectRatio).toBe("3:2");
    expect(res.printWidthIn).toBe(10);
    expect(res.printHeightIn).toBe(6.67);
    expect(res.ppi).toBeGreaterThan(250);
  });
  it("rejects zero or negative dimensions", () => {
    expect(() => calculateDisplayDpi({ widthPx: 0, heightPx: 1000, diagonalIn: 15 })).toThrow();
  });
});
