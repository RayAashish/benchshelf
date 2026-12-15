// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compressImageToTargetSize,
  convertHeicImage,
  convertPhysicalToPixels,
  convertPixelsToPhysical,
  injectJpegDpi,
  injectPngDpi,
  readImageDpi,
  readImageDimensionsFromHeader,
  resizeImageExact,
  setImageDpi,
} from "../src/core/engines/formImageEngine";
import { formatOcrLanguageName, listAvailableOcrLanguages } from "../src/core/engines/ocrEngine";
import { PASSPORT_PRESETS, PASSPORT_REMINDER } from "../src/core/engines/passportPresets";
import { compressPdfToTargetSize, imagesToPdfBuffers } from "../src/core/engines/pdfEngine";

const mockInvoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("Section 8 official-form dimensions, DPI, KB limits, HEIC, and offline OCR", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
  });

  it("converts px, mm, cm, and inches cleanly at arbitrary DPI", () => {
    expect(convertPhysicalToPixels(2, "in", 300)).toBe(600);
    expect(convertPhysicalToPixels(35, "mm", 300)).toBe(413);
    expect(convertPhysicalToPixels(45, "mm", 300)).toBe(531);
    expect(convertPhysicalToPixels(3.5, "cm", 300)).toBe(413);
    expect(convertPixelsToPhysical(600, "in", 300)).toBe(2);
    expect(convertPixelsToPhysical(413, "mm", 300)).toBeCloseTo(35, 0);
  });

  it("embeds and reads exact 300 DPI metadata in JPG APP0 and PNG pHYs without resampling", async () => {
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));

    const jpgHeader = readImageDimensionsFromHeader(jpg);
    const pngHeader = readImageDimensionsFromHeader(png);
    expect(jpgHeader).toEqual({ width: 64, height: 64 });
    expect(pngHeader).toEqual({ width: 64, height: 64 });

    expect(readImageDpi(injectJpegDpi(jpg, 300))).toBe(300);
    expect(readImageDpi(injectPngDpi(png, 600))).toBe(600);

    const noResample = await setImageDpi(jpg, "sample.jpg", { dpi: 300, resample: false });
    expect(noResample.width).toBe(64);
    expect(noResample.height).toBe(64);
    expect(readImageDpi(noResample.bytes)).toBe(300);
  });

  it("enforces resizeExact, compressToTargetSize limits, and passport preset disclaimers", async () => {
    expect(PASSPORT_REMINDER).toContain("Always check");
    expect(PASSPORT_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(fs.existsSync(path.join(process.cwd(), "docs", "PRESETS.md"))).toBe(true);

    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};

    mockInvoke.mockResolvedValueOnce({
      bytes: Array.from(jpg),
      width: 413,
      height: 531,
      format: "jpg",
    });
    const exact = await resizeImageExact(jpg, "sample.jpg", {
      widthPx: 413,
      heightPx: 531,
      mode: "fill",
      dpi: 300,
    });
    expect(exact.width).toBe(413);
    expect(exact.height).toBe(531);
    expect(readImageDpi(exact.bytes)).toBe(300);

    mockInvoke.mockResolvedValueOnce({
      bytes: Array.from(jpg),
      width: 64,
      height: 64,
      format: "jpg",
      quality: 74,
      downscaled: false,
    });
    const underLimit = await compressImageToTargetSize(jpg, "sample.jpg", {
      maxBytes: 20480,
      format: "jpg",
      dpi: 300,
    });
    expect(underLimit.bytes.byteLength).toBeLessThanOrEqual(20480);
    expect(readImageDpi(underLimit.bytes)).toBe(300);
  });

  it("creates A4/Letter PDFs with exact dimensions and enforces target KB budget", async () => {
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));

    const a4Out = await imagesToPdfBuffers([{ bytes: jpg, name: "sample.jpg" }], {
      pageSize: "a4",
      marginMm: 10,
      maxBytes: 50000,
    });
    expect(a4Out.bytes.byteLength).toBeLessThanOrEqual(50000);
    const a4Doc = await PDFDocument.load(a4Out.bytes);
    expect(Math.round(a4Doc.getPage(0).getWidth())).toBe(595);
    expect(Math.round(a4Doc.getPage(0).getHeight())).toBe(842);

    const letterOut = await imagesToPdfBuffers([{ bytes: jpg, name: "sample.jpg" }], {
      pageSize: "letter",
      marginMm: 12,
    });
    const letterDoc = await PDFDocument.load(letterOut.bytes);
    expect(Math.round(letterDoc.getPage(0).getWidth())).toBe(612);
    expect(Math.round(letterDoc.getPage(0).getHeight())).toBe(792);

    const samplePdf = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.pdf")));
    const compressedPdf = await compressPdfToTargetSize(samplePdf, { maxBytes: 10240 });
    expect(compressedPdf.bytes.byteLength).toBeLessThanOrEqual(10240);
  });

  it("decodes sample.heic cleanly and verifies local OCR asset bundle", async () => {
    const heic = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.heic")));
    const decoded = await convertHeicImage(heic, "sample.heic", { format: "jpg" });
    expect(decoded.width).toBe(64);
    expect(decoded.height).toBe(64);

    const langs = await listAvailableOcrLanguages();
    expect(langs).toContain("eng");
    expect(formatOcrLanguageName("eng")).toBe("English");
    const ocrDir = path.join(process.cwd(), "public", "ocr");
    expect(fs.existsSync(path.join(ocrDir, "eng.traineddata.gz"))).toBe(true);
    expect(fs.existsSync(path.join(ocrDir, "worker.min.js"))).toBe(true);
    expect(fs.existsSync(path.join(ocrDir, "tesseract-core-lstm.wasm"))).toBe(true);
  }, 20000);
});
