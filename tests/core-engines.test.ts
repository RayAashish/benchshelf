// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createZipArchive,
  extractZipArchive,
  inspectZipArchive,
} from "../src/core/engines/zipEngine";
import { processImage, generateFaviconPackZip } from "../src/core/engines/imageEngine";
import { processMediaFile } from "../src/core/engines/mediaEngine";
import { sha256Bytes, sha256ToolboxFile, stripImageExif } from "../src/core/engines/securityEngine";
import { applyTheme, getSavedThemeMode, saveThemeMode } from "../src/core/theme";

const mockInvoke = vi.fn();
const mockSave = vi.fn();

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: (...args: unknown[]) => mockSave(...args),
}));

vi.mock("@tauri-apps/plugin-opener", () => ({
  openUrl: vi.fn(),
}));

describe("Tauri runtime bridges & theme lifecycle", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
    mockSave.mockReset();
    window.localStorage.clear();
  });

  it("routes zip, image, security, and media engines through Tauri IPC when __TAURI_INTERNALS__ exists", async () => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};

    mockInvoke.mockResolvedValueOnce([80, 75, 3, 4]);
    const zipBytes = await createZipArchive(
      [{ name: "a.txt", bytes: new Uint8Array([1, 2]) }],
      "balanced"
    );
    expect(Array.from(zipBytes)).toEqual([80, 75, 3, 4]);

    mockInvoke.mockResolvedValueOnce([
      { name: "a.txt", size: 2, compressed_size: 2, is_dir: false },
    ]);
    const info = await inspectZipArchive(zipBytes);
    expect(info[0].name).toBe("a.txt");

    mockInvoke.mockResolvedValueOnce([{ name: "a.txt", bytes: [1, 2] }]);
    const extracted = await extractZipArchive(zipBytes);
    expect(extracted[0].bytes).toEqual(new Uint8Array([1, 2]));

    mockInvoke.mockResolvedValueOnce({
      bytes: [0xff, 0xd8, 0xff],
      width: 64,
      height: 64,
      format: "jpg",
    });
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const imgOut = await processImage(pngHeader, "pic.png", {
      operation: "convert",
      format: "jpg",
    });
    expect(imgOut.format).toBe("jpg");

    mockInvoke.mockResolvedValueOnce([80, 75, 3, 4]);
    const favZip = await generateFaviconPackZip(pngHeader, "icon.png");
    expect(favZip.byteLength).toBe(4);

    mockInvoke.mockResolvedValueOnce("abcd".repeat(16));
    const h = await sha256Bytes(new Uint8Array([1, 2, 3]));
    expect(h).toHaveLength(64);

    mockInvoke.mockResolvedValueOnce("ef01".repeat(16));
    const fileHash = await sha256ToolboxFile({
      name: "test.bin",
      size: 10,
      type: "",
      nativePath: "/tmp/test.bin",
    });
    expect(fileHash).toHaveLength(64);

    mockInvoke.mockResolvedValueOnce([0xff, 0xd8, 0xff]);
    const stripped = await stripImageExif(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "a.jpg");
    expect(stripped.bytes).toEqual(new Uint8Array([0xff, 0xd8, 0xff]));

    mockSave.mockResolvedValueOnce("/tmp/out.mp4");
    mockInvoke.mockResolvedValueOnce({
      outputPath: "/tmp/out.mp4",
      inputSize: 1000,
      outputSize: 500,
    });
    const mediaOut = await processMediaFile({
      file: { name: "in.mp4", size: 1000, type: "video/mp4", nativePath: "/tmp/in.mp4" },
      operation: "compress",
      preset: "balanced",
      suggestedName: "out.mp4",
    });
    expect(mediaOut.outputPath).toBe("/tmp/out.mp4");
    expect(mediaOut.outputSize).toBe(500);
  });

  it("saves and applies system, light, and dark themes", () => {
    expect(getSavedThemeMode()).toBe("system");
    saveThemeMode("dark");
    expect(getSavedThemeMode()).toBe("dark");
    expect(applyTheme("dark")).toBe("dark");
    expect(applyTheme("light")).toBe("light");
    expect(applyTheme("system")).toBe("light");
  });
});
