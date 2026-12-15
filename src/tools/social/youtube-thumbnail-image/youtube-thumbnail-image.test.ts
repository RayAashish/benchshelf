import { describe, expect, it } from "vitest";
import {
  computeSocialCropGeometry,
  SOCIAL_IMAGE_PRESETS,
} from "../../../core/engines/socialEngine";
describe("youtube-thumbnail-image", () => {
  it("defines exact preset dimensions and computes clean cover/contain crops", () => {
    const presets = SOCIAL_IMAGE_PRESETS["youtube-thumbnail-image"];
    expect(presets.length).toBeGreaterThanOrEqual(1);
    const p = presets[0];
    const cover = computeSocialCropGeometry(2000, 1000, p.width, p.height, "cover");
    expect(cover.dw).toBe(p.width);
    expect(cover.dh).toBe(p.height);
    const contain = computeSocialCropGeometry(1000, 2000, p.width, p.height, "contain");
    expect(contain.dw).toBeLessThanOrEqual(p.width);
    expect(contain.dh).toBeLessThanOrEqual(p.height);
  });
  it("rejects zero/negative image dimensions", () => {
    expect(() => computeSocialCropGeometry(0, 100, 100, 100, "cover")).toThrow();
  });
});
