import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat, validateImageBytes } from "../../../core/engines/imageEngine";
import { COMPRESS_QUALITY, pickCompressOutputFormat, tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/image-compress", () => {
  it("exports valid metadata and compression presets", () => {
    expect(tool.id).toBe("image-compress");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("ready");
    expect(COMPRESS_QUALITY.smallest).toBeLessThan(COMPRESS_QUALITY.balanced);
    expect(COMPRESS_QUALITY.balanced).toBeLessThan(COMPRESS_QUALITY.best);
    expect(pickCompressOutputFormat("png", "same")).toBe("png");
    expect(pickCompressOutputFormat("png", "jpg")).toBe("jpg");
  });

  it("validates real fixture JPG and PNG images", () => {
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    expect(validateImageBytes(jpg, "sample.jpg")).toBe("jpg");
    expect(validateImageBytes(png, "sample.png")).toBe("png");
  });

  it("rejects empty or invalid buffers and handles large buffers cleanly", () => {
    expect(() => validateImageBytes(new Uint8Array(0), "empty.jpg")).toThrow();
    expect(() => validateImageBytes(new TextEncoder().encode("not an image"), "bad.jpg")).toThrow();

    const largeFakePng = new Uint8Array(2 * 1024 * 1024);
    largeFakePng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    expect(detectImageFormat(largeFakePng, "big.png")).toBe("png");
  });
});
