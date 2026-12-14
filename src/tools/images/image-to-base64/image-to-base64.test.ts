import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { encodeImageToBase64, tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/image-to-base64", () => {
  it("encodes sample.png into data URL and raw Base64", () => {
    expect(tool.id).toBe("image-to-base64");
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    const dataUrl = encodeImageToBase64(png, "sample.png", "data-url");
    expect(dataUrl.startsWith("data:image/png;base64,iVBOR")).toBe(true);

    const raw = encodeImageToBase64(png, "sample.png", "raw");
    expect(raw.startsWith("iVBOR")).toBe(true);
  });

  it("rejects empty or non-image inputs", () => {
    expect(() => encodeImageToBase64(new Uint8Array(), "empty.png", "raw")).toThrow();
    expect(() =>
      encodeImageToBase64(new TextEncoder().encode("not an image"), "bad.png", "raw")
    ).toThrow();
  });

  it("encodes large buffers reliably", () => {
    const large = new Uint8Array(512 * 1024);
    large.set([0x89, 0x50, 0x4e, 0x47], 0);
    const out = encodeImageToBase64(large, "big.png", "raw");
    expect(out.length).toBeGreaterThan(600000);
  });
});
