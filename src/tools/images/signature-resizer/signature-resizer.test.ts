// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanSignatureImage, readImageDpi } from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const mockInvoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/signature-resizer", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
  });

  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("signature-resizer");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("routes desktop signature resizing cleanly and rejects invalid input", async () => {
    await expect(
      cleanSignatureImage(new Uint8Array(), "empty.png", {
        whitenThreshold: 175,
        inkContrast: 1.8,
        widthPx: 140,
        heightPx: 60,
        format: "jpg",
      })
    ).rejects.toThrow();

    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    mockInvoke.mockResolvedValueOnce({
      bytes: Array.from(jpg),
      width: 140,
      height: 60,
      format: "jpg",
    });

    const out = await cleanSignatureImage(jpg, "sample.jpg", {
      whitenThreshold: 175,
      inkContrast: 1.8,
      widthPx: 140,
      heightPx: 60,
      dpi: 300,
      format: "jpg",
    });
    expect(out.width).toBe(140);
    expect(out.height).toBe(60);
    expect(readImageDpi(out.bytes)).toBe(300);
  });
});
