import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildIcoFromPngBuffers } from "../../../core/engines/imageEffectsEngine";
import { generateMultiSizeIco, tool } from "./index";

describe("Image to ICO", () => {
  it("packs PNG buffers into valid ICO headers and registers cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    const ico = buildIcoFromPngBuffers([
      { pngBytes: png, size: 16 },
      { pngBytes: png, size: 32 },
    ]);
    // ICO header: reserved(0,0), type(1,0), count(2,0)
    expect(ico[0]).toBe(0);
    expect(ico[2]).toBe(1);
    expect(ico[4]).toBe(2);
    expect(ico.byteLength).toBe(6 + 32 + png.byteLength * 2);
  });

  it("rejects empty png lists or invalid input bytes", async () => {
    expect(() => buildIcoFromPngBuffers([])).toThrow();
    await expect(
      generateMultiSizeIco(new Uint8Array([1, 2]), "bad.png", "classic")
    ).rejects.toThrow();
  });
});
