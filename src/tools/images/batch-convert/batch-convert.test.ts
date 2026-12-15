import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { convertOneForBatch, tool } from "./index";

describe("Batch Convert", () => {
  it("exposes ready contract and reads fixture format", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(png, "sample.png")).toBe("png");
  });

  it("rejects empty or corrupted inputs cleanly", async () => {
    await expect(convertOneForBatch(new Uint8Array([]), "empty.png", "jpg")).rejects.toThrow();
    await expect(convertOneForBatch(new Uint8Array([9, 8]), "bad.bin", "webp")).rejects.toThrow();
  });
});
