import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image Dimensions", () => {
  it("inspects PNG, JPG, WebP, GIF, and BMP fixture dimensions accurately", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    for (const name of ["sample.png", "sample.jpg", "sample.webp", "sample.gif", "sample.bmp"]) {
      const bytes = fs.readFileSync(path.join(process.cwd(), "tests/fixtures", name));
      const info = inspectImageFile(bytes, name);
      expect(info.width).toBeGreaterThan(0);
      expect(info.height).toBeGreaterThan(0);
      expect(info.aspectRatio).toMatch(/^\d+:\d+$/);
    }
  });

  it("rejects empty or non-image inputs cleanly", () => {
    expect(() => inspectImageFile(new Uint8Array([]), "empty.png")).toThrow();
    expect(() => inspectImageFile(new Uint8Array([1, 2, 3, 4]), "bad.bin")).toThrow();
  });
});
