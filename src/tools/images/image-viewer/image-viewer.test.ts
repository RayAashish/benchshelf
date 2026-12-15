import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image Viewer", () => {
  it("validates fixture formats and guide cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const webp = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.webp"));
    const info = inspectImageFile(webp, "sample.webp");
    expect(info.width).toBeGreaterThan(0);
  });

  it("rejects empty or invalid bytes cleanly", () => {
    expect(() => inspectImageFile(new Uint8Array([]), "empty.png")).toThrow();
  });
});
