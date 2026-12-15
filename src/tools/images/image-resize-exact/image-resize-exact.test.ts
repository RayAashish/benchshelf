import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  convertPhysicalToPixels,
  injectJpegDpi,
  injectPngDpi,
  readImageDpi,
} from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/image-resize-exact", () => {
  it("exports valid metadata, forms highlight, and guide", () => {
    expect(tool.id).toBe("image-resize-exact");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("converts mm, cm, and inches cleanly to pixels at chosen DPI", () => {
    expect(convertPhysicalToPixels(2, "in", 300)).toBe(600);
    expect(convertPhysicalToPixels(35, "mm", 300)).toBe(413);
    expect(convertPhysicalToPixels(45, "mm", 300)).toBe(531);
    expect(convertPhysicalToPixels(3.5, "cm", 300)).toBe(413);
  });

  it("embeds readable 300 DPI metadata into real JPG and PNG fixtures", () => {
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));

    const jpgWithDpi = injectJpegDpi(jpg, 300);
    expect(readImageDpi(jpgWithDpi)).toBe(300);

    const pngWithDpi = injectPngDpi(png, 300);
    expect(readImageDpi(pngWithDpi)).toBe(300);
  });
});
