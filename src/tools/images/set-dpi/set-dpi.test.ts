import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readImageDpi, setImageDpi } from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/set-dpi", () => {
  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("set-dpi");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("updates JPG and PNG DPI metadata without resampling", async () => {
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));

    const outJpg = await setImageDpi(jpg, "sample.jpg", { dpi: 300, resample: false });
    expect((outJpg.width, outJpg.height)).toBe(64);
    expect(readImageDpi(outJpg.bytes)).toBe(300);

    const outPng = await setImageDpi(png, "sample.png", { dpi: 600, resample: false });
    expect(outPng.width).toBe(64);
    expect(readImageDpi(outPng.bytes)).toBe(600);
  });

  it("rejects out-of-range DPI or empty input", async () => {
    await expect(
      setImageDpi(new Uint8Array(), "empty.jpg", { dpi: 300, resample: false })
    ).rejects.toThrow();
    await expect(
      setImageDpi(new Uint8Array([1, 2]), "bad.jpg", { dpi: 0, resample: false })
    ).rejects.toThrow();
  });
});
