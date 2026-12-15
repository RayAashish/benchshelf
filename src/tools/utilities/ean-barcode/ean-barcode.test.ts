import { describe, expect, it } from "vitest";
import { encodeEan13Svg } from "../../../core/engines/barcodeQrEngine";
describe("ean-barcode", () => {
  it("runs local engine logic cleanly", async () => {
    const res = encodeEan13Svg("590123412345");
    expect(res.code).toBe("5901234123457");
    expect(res.svg).toContain("<rect");
  });
});
