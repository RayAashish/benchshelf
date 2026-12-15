import { describe, expect, it } from "vitest";
import { buildQrZipFromCsv } from "../../../core/engines/extraToolsEngine";
describe("batch-csv-qr", () => {
  it("builds a valid ZIP containing multiple QR PNGs from CSV", async () => {
    const res = await buildQrZipFromCsv("label\nAlpha Badge\nBeta Badge");
    expect(res.count).toBe(2);
    expect(res.zipBytes[0]).toBe(0x50);
    expect(res.zipBytes[1]).toBe(0x4b);
  });
  it("rejects empty CSVs", async () => {
    await expect(buildQrZipFromCsv("   ")).rejects.toThrow();
  });
});
