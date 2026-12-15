import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat, processImage } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("Image Flip", () => {
  it("verifies contract and fixture detection cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const jpg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    expect(detectImageFormat(jpg, "sample.jpg")).toBe("jpg");
  });

  it("rejects empty or corrupt bytes cleanly", async () => {
    await expect(
      processImage(new Uint8Array([]), "empty.jpg", { operation: "rotate", rotateAction: "flip-h" })
    ).rejects.toThrow();
  });
});
