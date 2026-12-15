import { describe, expect, it } from "vitest";
import { renderTextOverlayOnImage } from "../../../core/engines/mockupEngine";
import { tool } from "./index";

describe("Add Caption", () => {
  it("registers as ready with required guide", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects empty or invalid bytes cleanly in non-canvas environments", async () => {
    await expect(
      renderTextOverlayOnImage(new Uint8Array([]), "image/png", { mode: "caption" })
    ).rejects.toThrow();
  });
});
