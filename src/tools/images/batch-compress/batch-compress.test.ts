import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { compressOneForBatch, tool } from "./index";

describe("Batch Compress", () => {
  it("registers ready with complete guide and validates fixture format", () => {
    expect(tool.id).toBe("batch-compress");
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const jpg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    expect(detectImageFormat(jpg, "sample.jpg")).toBe("jpg");
  });

  it("rejects empty or corrupt bytes safely", async () => {
    await expect(
      compressOneForBatch(new Uint8Array([]), "empty.jpg", "balanced")
    ).rejects.toThrow();
    await expect(
      compressOneForBatch(new Uint8Array([1, 2, 3]), "bad.bin", "smallest")
    ).rejects.toThrow();
  });
});
