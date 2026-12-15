import { describe, expect, it } from "vitest";
import QRCode from "qrcode";
import { decodeQrFromImageBytes } from "../../../core/engines/barcodeQrEngine";
describe("qr-scanner", () => {
  it("runs local engine logic cleanly", async () => {
    const pngBuf = await QRCode.toBuffer("https://example.com/local-ok", { width: 240, margin: 2 });
    const decoded = await decodeQrFromImageBytes(new Uint8Array(pngBuf), "image/png");
    expect(decoded).toBe("https://example.com/local-ok");
    await expect(decodeQrFromImageBytes(new Uint8Array([0, 1, 2]))).rejects.toThrow();
  });
});
