import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat, validateImageBytes } from "../../../core/engines/imageEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/image-convert", () => {
  it("exports ready metadata and detects PNG/JPG fixture formats", () => {
    expect(tool.id).toBe("image-convert");
    expect(tool.status).toBe("ready");

    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    expect(detectImageFormat(png)).toBe("png");
    expect(detectImageFormat(jpg)).toBe("jpg");
  });

  it("rejects empty and non-image inputs", () => {
    expect(() => validateImageBytes(new Uint8Array())).toThrow();
    expect(() => validateImageBytes(new Uint8Array([1, 2, 3, 4]))).toThrow();
  });

  it("identifies WebP RIFF headers even on large buffers", () => {
    const big = new Uint8Array(1024 * 1024);
    big.set([0x52, 0x49, 0x46, 0x46], 0);
    big.set([0x57, 0x45, 0x42, 0x50], 8);
    expect(detectImageFormat(big)).toBe("webp");
  });
});
