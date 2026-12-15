import { describe, expect, it } from "vitest";
import { encodeUpcASvg } from "../../../core/engines/barcodeQrEngine";
describe("upc-barcode", () => {
  it("runs local engine logic cleanly", async () => {
    const res = encodeUpcASvg("03600029145");
    expect(res.code).toBe("036000291452");
    expect(res.svg).toContain("<svg");
  });
});
