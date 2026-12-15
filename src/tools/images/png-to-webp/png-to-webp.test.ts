import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat, processImage } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("PNG To WebP", () => {
  it("registers cleanly and recognizes fixture input format", () => {
    expect(tool.id).toBe("png-to-webp");
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const bytes = fs.readFileSync(path.join(process.cwd(), "tests/fixtures", "sample.png"));
    expect(detectImageFormat(bytes, "sample.png")).toBe("png");
  });

  it("rejects empty or corrupt bytes safely", async () => {
    await expect(
      processImage(new Uint8Array([]), "sample.png", { operation: "convert", format: "webp" })
    ).rejects.toThrow();
    await expect(
      processImage(new Uint8Array([0, 1, 2]), "broken.bin", {
        operation: "convert",
        format: "webp",
      })
    ).rejects.toThrow();
  });
});
