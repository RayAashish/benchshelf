import { describe, expect, it } from "vitest";
import { convertPhysicalToPixels } from "../../../core/engines/formImageEngine";
import { PASSPORT_PRESETS, PASSPORT_REMINDER } from "../../../core/engines/passportPresets";
import { tool } from "./index";

describe("images/passport-photo-maker", () => {
  it("exports valid metadata, reminder, presets, and guide", () => {
    expect(tool.id).toBe("passport-photo-maker");
    expect(tool.featuredGroup).toBe("forms");
    expect(PASSPORT_REMINDER).toContain("Always check");
    expect(PASSPORT_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("matches exact preset pixel dimensions at 300 DPI", () => {
    const us = PASSPORT_PRESETS.find((p) => p.id === "us-2x2")!;
    expect(convertPhysicalToPixels(us.width, us.unit, us.dpi)).toBe(600);
    expect(convertPhysicalToPixels(us.height, us.unit, us.dpi)).toBe(600);

    const ukEu = PASSPORT_PRESETS.find((p) => p.id === "uk-eu-35x45")!;
    expect(convertPhysicalToPixels(ukEu.width, ukEu.unit, ukEu.dpi)).toBe(413);
    expect(convertPhysicalToPixels(ukEu.height, ukEu.unit, ukEu.dpi)).toBe(531);
  });
});
