import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { resizeOneForBatch, tool } from "./index";

describe("Batch Resize", () => {
  it("registers ready with complete guide and checks sample fixture", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(png, "sample.png")).toBe("png");
  });

  it("rejects empty or invalid bytes cleanly", async () => {
    await expect(
      resizeOneForBatch(new Uint8Array([]), "empty.png", 400, undefined, true)
    ).rejects.toThrow();
    await expect(
      resizeOneForBatch(new Uint8Array([1, 2]), "bad.bin", 400, undefined, true)
    ).rejects.toThrow();
  });
});
