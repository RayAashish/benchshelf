import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { runPhotoEditPipeline, tool } from "./index";

describe("Photo Editor", () => {
  it("registers ready with complete guide and validates fixture input", async () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(sample, "sample.png")).toBe("png");
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    await expect(
      runPhotoEditPipeline(new Uint8Array([0, 1]), "bad.png", {
        transform: "none",
        brightness: 10,
        contrast: 1.1,
        saturation: 1,
        warmth: 0,
        vignette: 0,
        format: "png",
      })
    ).rejects.toThrow();
  });

  it("rejects empty files cleanly", async () => {
    await expect(
      runPhotoEditPipeline(new Uint8Array([]), "empty.jpg", {
        transform: "cw90",
        brightness: 0,
        contrast: 1,
        saturation: 1,
        warmth: 0,
        vignette: 0,
        format: "jpg",
      })
    ).rejects.toThrow();
  });
});
