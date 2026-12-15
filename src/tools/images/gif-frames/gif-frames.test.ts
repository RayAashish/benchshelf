import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractGifFrames, packageGifFramesZip } from "../../../core/engines/gifEngine";
import { tool } from "./index";

describe("GIF Frames", () => {
  it("bundles extracted frames cleanly into ZIP and detects GIF fixture", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const gif = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.gif"));
    expect(gif.subarray(0, 3).toString("ascii")).toBe("GIF");

    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    const zip = await packageGifFramesZip(
      [{ index: 1, pngBytes: png, width: 16, height: 16 }],
      "test"
    );
    expect(zip[0]).toBe(0x50); // P
    expect(zip[1]).toBe(0x4b); // K
  });

  it("rejects empty or non-GIF bytes safely", async () => {
    await expect(extractGifFrames(new Uint8Array([]))).rejects.toThrow();
    await expect(
      extractGifFrames(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0]))
    ).rejects.toThrow();
  });
});
