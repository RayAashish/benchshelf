// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildPhotoSheet,
  computePhotoSheetLayout,
  readImageDpi,
} from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const mockInvoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/photo-sheet-print", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
  });

  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("photo-sheet-print");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("computes exact 4x6 and A4 sheet dimensions and photo capacity at 300 DPI", async () => {
    const layout4x6 = computePhotoSheetLayout({
      sheetPreset: "4x6",
      photoWidthMm: 35,
      photoHeightMm: 45,
      dpi: 300,
      spacingMm: 3,
    });
    expect(layout4x6.sheetW).toBe(1800);
    expect(layout4x6.sheetH).toBe(1200);
    expect(layout4x6.countPlaced).toBeGreaterThanOrEqual(4);

    const layoutA4 = computePhotoSheetLayout({
      sheetPreset: "a4",
      photoWidthMm: 35,
      photoHeightMm: 45,
      dpi: 300,
      spacingMm: 3,
    });
    expect(layoutA4.sheetW).toBe(2480);
    expect(layoutA4.sheetH).toBe(3508);
    expect(layoutA4.countPlaced).toBeGreaterThanOrEqual(20);

    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    mockInvoke.mockResolvedValueOnce({
      bytes: Array.from(png),
      width: layoutA4.sheetW,
      height: layoutA4.sheetH,
      format: "png",
    });

    const out = await buildPhotoSheet(png, "sample.png", {
      sheetPreset: "a4",
      photoWidthMm: 35,
      photoHeightMm: 45,
      dpi: 300,
      spacingMm: 3,
      cutMarks: true,
      format: "png",
    });
    expect(out.sheetWidth).toBe(2480);
    expect(out.sheetHeight).toBe(3508);
    expect(out.countPlaced).toBeGreaterThanOrEqual(20);
    expect(readImageDpi(out.bytes)).toBe(300);
  });
});
