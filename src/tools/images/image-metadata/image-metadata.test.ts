import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image Metadata", () => {
  it("extracts metadata flags cleanly across PNG and JPEG fixtures", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    const pngInfo = inspectImageFile(png, "sample.png");
    expect(pngInfo.format).toBe("png");
    expect(typeof pngInfo.hasMetadata).toBe("boolean");

    const jpg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    const jpgInfo = inspectImageFile(jpg, "sample.jpg");
    expect(jpgInfo.format).toBe("jpg");
  });

  it("rejects empty or invalid buffers safely", () => {
    expect(() => inspectImageFile(new Uint8Array([]), "empty.jpg")).toThrow();
  });
});
