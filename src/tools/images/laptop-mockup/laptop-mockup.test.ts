import { describe, expect, it } from "vitest";
import {
  buildFramedMockupDimensions,
  renderImageInMockup,
} from "../../../core/engines/mockupEngine";
import { tool } from "./index";

describe("Laptop Mockup", () => {
  it("computes accurate frame dimensions cleanly and validates contract", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const dims = buildFramedMockupDimensions(800, 600, "laptop", 48);
    expect(dims.canvasW).toBe(896);
    expect(dims.canvasH).toBeGreaterThanOrEqual(696);
  });

  it("rejects empty inputs safely when canvas unavailable", async () => {
    await expect(
      renderImageInMockup(new Uint8Array([]), "image/png", { kind: "laptop" })
    ).rejects.toThrow();
  });
});
