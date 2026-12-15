import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { rotateOneForBatch, tool } from "./index";

describe("Batch Rotate", () => {
  it("registers ready with complete guide and checks PNG fixture", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(png, "sample.png")).toBe("png");
  });

  it("rejects empty or invalid buffers cleanly", async () => {
    await expect(rotateOneForBatch(new Uint8Array([]), "empty.png", "cw90")).rejects.toThrow();
    await expect(rotateOneForBatch(new Uint8Array([5, 4]), "bad.bin", "180")).rejects.toThrow();
  });
});
