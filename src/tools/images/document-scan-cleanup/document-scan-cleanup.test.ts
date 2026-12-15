// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanDocumentScan } from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const mockInvoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/document-scan-cleanup", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
  });

  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("document-scan-cleanup");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("routes desktop cleanup requests and rejects non-image input cleanly", async () => {
    await expect(
      cleanDocumentScan(new Uint8Array(), "empty.jpg", {
        mode: "bw",
        brightness: 10,
        contrast: 1.4,
        rotationDeg: 90,
        format: "png",
      })
    ).rejects.toThrow(/empty|supported image|desktop app/i);

    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    mockInvoke.mockResolvedValueOnce({
      bytes: Array.from(png),
      width: 64,
      height: 64,
      format: "png",
    });

    const out = await cleanDocumentScan(png, "sample.png", {
      mode: "bw",
      brightness: 10,
      contrast: 1.4,
      rotationDeg: 90,
      format: "png",
    });
    expect(mockInvoke).toHaveBeenCalledWith(
      "process_image",
      expect.objectContaining({
        req: expect.objectContaining({ operation: "rotate", rotateAction: "cw90" }),
      })
    );
    expect(out.width).toBe(64);
    expect(out.height).toBe(64);
    expect(out.bytes.byteLength).toBeGreaterThan(0);
  });
});
