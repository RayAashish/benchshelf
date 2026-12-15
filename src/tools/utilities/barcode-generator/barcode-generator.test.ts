import { describe, expect, it } from "vitest";
import { encodeCode39Svg } from "../../../core/engines/barcodeQrEngine";
describe("barcode-generator", () => {
  it("runs local engine logic cleanly", async () => {
    expect(encodeCode39Svg("SKU-104").svg).toContain("<svg");
    expect(() => encodeCode39Svg("")).toThrow();
  });
});
