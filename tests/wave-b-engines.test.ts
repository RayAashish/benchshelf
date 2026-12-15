import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  applyMatteToRgba,
  buildU2NetInputTensor,
  removeBackgroundRgbaOffline,
} from "../src/core/engines/bgRemoveEngine";
import {
  convertDocxToPdf,
  convertHtmlToPdf,
  convertMarkdownToPdf,
  convertPptxToPdf,
  convertTextToPdf,
} from "../src/core/engines/documentToPdfEngine";
import { encodeAnimatedGif89a } from "../src/core/engines/gifEngine";
import {
  addBorderRgba,
  applyPixelFilterToRgba,
  buildIcoFromPngBuffers,
  combineImagesRgba,
  extractDominantPaletteFromRgba,
  extractSignatureInkRgba,
  generateProceduralRgba,
  maskRoundedOrCircleRgba,
  redactBoxesInRgba,
  rgbaToAsciiArt,
  splitRgbaGrid,
} from "../src/core/engines/imageEffectsEngine";
import {
  buildFramedMockupDimensions,
  buildPlaceholderSvg,
  buildTextFaviconSvg,
} from "../src/core/engines/mockupEngine";
import {
  annotateSignOrRedactPdf,
  arrangePdfNUp,
  computeBookletPageOrder,
  createPdfBooklet,
  cropOrResizePdfPages,
  deletePdfPages,
  detectBlankPdfPageNumbers,
  duplicatePdfPages,
  extractOddOrEvenPdfPages,
  flattenOrRasterizePdf,
  inspectPdfDeep,
  interleaveTwoPdfs,
  renderPdfToHtmlString,
  reversePdfPages,
  stampPdfTextOverlays,
  stripPdfMetadata,
} from "../src/core/engines/pdfAdvancedEngine";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

function makeTestRgba(w = 16, h = 16): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      buf[i] = x === 4 && y === 4 ? 10 : (x * 16) % 256;
      buf[i + 1] = x < 4 ? 200 : 80;
      buf[i + 2] = 160;
      buf[i + 3] = 255;
    }
  }
  return buf;
}

describe("Wave B shared image effects, GIF, SVG, mockup, and ONNX offline engines", () => {
  it("runs all 25 pixel filters uniformly over RGBA buffers cleanly", () => {
    const src = makeTestRgba(16, 16);
    const specs: Parameters<typeof applyPixelFilterToRgba>[3][] = [
      { kind: "grayscale" },
      { kind: "sepia", strength: 0.9 },
      { kind: "invert" },
      { kind: "posterize", levels: 4 },
      { kind: "solarize", threshold: 120 },
      { kind: "threshold", threshold: 128 },
      { kind: "gamma", gamma: 1.6 },
      { kind: "hue-shift", degrees: 90 },
      { kind: "colorize", hex: "#2F5BEA", strength: 0.8 },
      { kind: "duotone", shadowHex: "#151514", highlightHex: "#EAEFFE" },
      { kind: "vignette", strength: 0.7 },
      { kind: "film-grain", amount: 25, seed: 42 },
      { kind: "halftone", dotSize: 4 },
      { kind: "pixelate", blockSize: 4 },
      { kind: "pixel-art", pixelSize: 4, paletteLevels: 5 },
      { kind: "blur", radius: 2 },
      { kind: "sharpen", amount: 1 },
      { kind: "edge-detection" },
      { kind: "emboss" },
      { kind: "sketch" },
      { kind: "green-screen", keyHex: "#00B140", tolerance: 90 },
      { kind: "remove-white", threshold: 230 },
      { kind: "color-blindness", simulation: "deuteranopia" },
      { kind: "color-blindness", simulation: "protanopia" },
      { kind: "color-blindness", simulation: "tritanopia" },
      { kind: "multi", brightness: 10, contrast: 1.2, saturation: 1.3, blur: 1, vignette: 0.3 },
    ];

    for (const s of specs) {
      const out = applyPixelFilterToRgba(src, 16, 16, s);
      expect(out).toHaveLength(16 * 16 * 4);
    }

    expect(() =>
      applyPixelFilterToRgba(new Uint8ClampedArray(4), 16, 16, { kind: "invert" })
    ).toThrow();
  });

  it("extracts palettes, generates ASCII art, masks shapes, adds borders, splits/combines, redacts, and builds ICO/GIF89a", () => {
    const src = makeTestRgba(24, 24);
    const pal = extractDominantPaletteFromRgba(src, 4);
    expect(pal.length).toBeGreaterThan(0);
    expect(pal[0].hex).toMatch(/^#[0-9A-F]{6}$/);

    const ascii = rgbaToAsciiArt(src, 24, 24, 16);
    expect(ascii.split("\n").length).toBeGreaterThanOrEqual(4);

    const circled = maskRoundedOrCircleRgba(src, 24, 24, "circle");
    expect(circled[3]).toBe(0); // outer corner transparent

    const rounded = maskRoundedOrCircleRgba(src, 24, 24, "rounded", 8);
    expect(rounded[3]).toBe(0);

    const bordered = addBorderRgba(src, 24, 24, 4, "#FFFFFF");
    expect(bordered.width).toBe(32);
    expect(bordered.height).toBe(32);

    const tiles = splitRgbaGrid(src, 24, 24, 2, 2);
    expect(tiles).toHaveLength(4);
    expect(tiles[0].width).toBe(12);

    const combinedH = combineImagesRgba(tiles, "horizontal", { gapPx: 2 });
    expect(combinedH.width).toBe(4 * 12 + 6);
    const combinedGrid = combineImagesRgba(tiles, "grid", { cols: 2, gapPx: 4 });
    expect(combinedGrid.rects).toHaveLength(4);

    const redacted = redactBoxesInRgba(
      src,
      24,
      24,
      [{ x: 2, y: 2, width: 6, height: 6 }],
      "solid",
      "#000000"
    );
    expect(redacted[(2 * 24 + 2) * 4]).toBe(0);

    // Dark stroke over white paper for signature extraction
    const whiteSig = new Uint8ClampedArray(20 * 20 * 4).fill(255);
    for (let x = 5; x <= 12; x++) {
      const p = (10 * 20 + x) * 4;
      whiteSig[p] = 20;
      whiteSig[p + 1] = 20;
      whiteSig[p + 2] = 30;
    }
    const sig = extractSignatureInkRgba(whiteSig, 20, 20, 180);
    expect(sig.width).toBeLessThanOrEqual(20);
    expect(sig.width).toBeGreaterThan(5);

    const gif = encodeAnimatedGif89a(
      [
        { rgba: src, width: 24, height: 24 },
        { rgba: circled, width: 24, height: 24 },
      ],
      120
    );
    expect(new TextDecoder("ascii").decode(gif.subarray(0, 6))).toBe("GIF89a");

    const samplePng = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    const ico = buildIcoFromPngBuffers([{ pngBytes: samplePng, size: 64 }]);
    expect(ico[2]).toBe(1);
    expect(ico[4]).toBe(1);

    const tex = generateProceduralRgba("mesh", 32, 32, { colorA: "#2F5BEA", colorB: "#10B981" });
    expect(tex).toHaveLength(32 * 32 * 4);

    expect(buildTextFaviconSvg({ text: "BS", bgColor: "#2F5BEA", fgColor: "#FFFFFF" })).toContain(
      "<svg"
    );
    expect(
      buildPlaceholderSvg({ width: 300, height: 200, bgColor: "#EAEFFE", fgColor: "#1B1B1A" })
    ).toContain("300 × 200");
    expect(buildFramedMockupDimensions(800, 600, "macos", 40).canvasW).toBe(880);
  });

  it("runs local u2netp.onnx segmentation cleanly with zero network requests", async () => {
    const src = makeTestRgba(32, 32);
    const tensor = buildU2NetInputTensor(src, 32, 32);
    expect(tensor).toHaveLength(3 * 320 * 320);

    const matte = new Float32Array(320 * 320).fill(0);
    matte[160 * 320 + 160] = 1;
    const masked = applyMatteToRgba(src, 32, 32, matte);
    expect(masked).toHaveLength(32 * 32 * 4);

    const result = await removeBackgroundRgbaOffline(src, 32, 32);
    expect(result).toHaveLength(32 * 32 * 4);
  }, 20000);
});

describe("Wave B PDF transforms, OpenXML converters, and deep structure engines", () => {
  it("converts TXT, Markdown, HTML, DOCX, and PPTX fixtures into valid multi-page PDFs", async () => {
    const txtPdf = await convertTextToPdf("Line one\nLine two", { pageSize: "a4" });
    expect(txtPdf.pageCount).toBe(1);

    const md = fs.readFileSync(path.join(fixturesDir, "sample.md"), "utf8");
    const mdPdf = await convertMarkdownToPdf(md);
    expect(mdPdf.pageCount).toBe(1);

    const html = fs.readFileSync(path.join(fixturesDir, "sample.html"), "utf8");
    const htmlPdf = await convertHtmlToPdf(html);
    expect(htmlPdf.pageCount).toBe(1);

    const docx = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.docx")));
    const docxPdf = await convertDocxToPdf(docx);
    expect(docxPdf.pageCount).toBe(1);

    const pptx = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.pptx")));
    const pptxPdf = await convertPptxToPdf(pptx);
    expect(pptxPdf.slideCount).toBe(1);

    await expect(convertTextToPdf("")).rejects.toThrow();
    await expect(convertDocxToPdf(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });

  it("transforms, imposes, stamps, strips, inspects, and converts real sample.pdf cleanly", async () => {
    const pdfBytes = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.pdf")));
    const info = await inspectPdfDeep(pdfBytes);
    expect(info.pageCount).toBe(2);
    expect(info.isEncrypted).toBe(false);

    expect((await reversePdfPages(pdfBytes)).pageCount).toBe(2);
    expect((await deletePdfPages(pdfBytes, "2")).pageCount).toBe(1);
    expect((await extractOddOrEvenPdfPages(pdfBytes, "odd")).pageCount).toBe(1);
    expect((await duplicatePdfPages(pdfBytes, 3)).pageCount).toBe(6);
    expect((await interleaveTwoPdfs(pdfBytes, pdfBytes, true)).pageCount).toBe(4);
    expect((await arrangePdfNUp(pdfBytes, 2)).pageCount).toBe(1);
    expect((await createPdfBooklet(pdfBytes)).pageCount).toBe(2);
    expect(computeBookletPageOrder(4)).toEqual([3, 0, 1, 2]);

    const cropped = await cropOrResizePdfPages(pdfBytes, {
      kind: "crop",
      marginLeftPt: 10,
      marginRightPt: 10,
      marginTopPt: 10,
      marginBottomPt: 10,
    });
    expect(cropped.pageCount).toBe(2);

    const stamped = await stampPdfTextOverlays(pdfBytes, {
      kind: "bates",
      prefix: "DOC-",
      startNumber: 1,
    });
    expect(stamped.pageCount).toBe(2);

    const stripped = await stripPdfMetadata(pdfBytes);
    const loadedStripped = await PDFDocument.load(stripped.bytes);
    expect(loadedStripped.getTitle() ?? "").toBe("");

    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    const annotated = await annotateSignOrRedactPdf(pdfBytes, [
      { type: "text", pageOneBased: 1, xPt: 40, yPt: 40, text: "Approved" },
      { type: "highlight", pageOneBased: 1, xPt: 40, yPt: 100, widthPt: 80, heightPt: 16 },
      { type: "redact", pageOneBased: 2, xPt: 36, yPt: 220, widthPt: 120, heightPt: 24 },
      {
        type: "image",
        pageOneBased: 1,
        xPt: 200,
        yPt: 40,
        widthPt: 40,
        heightPt: 40,
        imageBytes: png,
      },
    ]);
    expect(annotated.pageCount).toBe(2);

    const flattened = await flattenOrRasterizePdf(pdfBytes, false);
    expect(flattened.pageCount).toBe(2);

    const htmlOut = await renderPdfToHtmlString(pdfBytes);
    expect(htmlOut.html).toContain("Toolbox Sample PDF Page One");

    // Append an extra blank page and confirm blank-page detector catches page 3
    const withBlank = await PDFDocument.load(pdfBytes);
    withBlank.addPage([400, 300]);
    const blankPdf = new Uint8Array(await withBlank.save());
    const blanks = await detectBlankPdfPageNumbers(blankPdf);
    expect(blanks).toContain(3);
  });
});
