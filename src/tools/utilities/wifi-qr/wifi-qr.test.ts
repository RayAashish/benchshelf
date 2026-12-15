import { describe, expect, it } from "vitest";
import { generateWifiQrSvg } from "../../../core/engines/barcodeQrEngine";
describe("wifi-qr", () => {
  it("runs local engine logic cleanly", async () => {
    const out = await generateWifiQrSvg({ ssid: "StudioNet", password: "secret", security: "WPA" });
    expect(out.payload).toContain("WIFI:T:WPA;S:StudioNet;");
    expect(out.pngBytes.byteLength).toBeGreaterThan(100);
  });
});
