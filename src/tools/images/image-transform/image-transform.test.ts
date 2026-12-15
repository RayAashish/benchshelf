import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { runImageTransform, tool } from "./index";

describe("Image Transform", () => {
  it("inspects fixtures cleanly and validates contract", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(inspectImageFile(png, "sample.png").width).toBeGreaterThan(0);
  });

  it("rejects empty or invalid buffers safely", async () => {
    await expect(
      runImageTransform(new Uint8Array([]), "empty.png", "cw90", 50, "png")
    ).rejects.toThrow();
  });
});
