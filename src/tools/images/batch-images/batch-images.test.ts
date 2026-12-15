import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { processPipelineForBatch, tool } from "./index";

describe("Batch Images", () => {
  it("validates fixture format and guide", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const webp = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.webp"));
    expect(detectImageFormat(webp, "sample.webp")).toBe("webp");
  });

  it("rejects empty or invalid bytes safely", async () => {
    await expect(
      processPipelineForBatch(new Uint8Array([]), "empty.png", {
        maxWidth: 800,
        format: "webp",
        quality: 80,
      })
    ).rejects.toThrow();
  });
});
