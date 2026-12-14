import { PDFDocument, degrees } from "pdf-lib";
import { detectImageFormat } from "./imageEngine";
import { createZipArchive } from "./zipEngine";

let workerConfigured = false;

async function getPdfJs() {
  if (typeof window !== "undefined") {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    if (!workerConfigured) {
      const workerMod = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;
      workerConfigured = true;
    }
    return pdfjs;
  }
  return import("pdfjs-dist/legacy/build/pdf.mjs");
}

function assertPdfBytes(bytes: Uint8Array): void {
  if (bytes.byteLength === 0) {
    throw new Error("That file is empty.");
  }
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 16));
  if (!head.includes("%PDF-")) {
    throw new Error("That file does not look like a PDF.");
  }
}

export async function loadPdfDocument(bytes: Uint8Array): Promise<PDFDocument> {
  assertPdfBytes(bytes);
  try {
    return await PDFDocument.load(bytes);
  } catch {
    throw new Error("Could not open that PDF. It may be corrupted or password-protected.");
  }
}

export async function mergePdfBuffers(
  inputs: Uint8Array[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (inputs.length < 2) {
    throw new Error("Please add at least two PDF files to merge.");
  }
  const merged = await PDFDocument.create();
  for (const buf of inputs) {
    const doc = await loadPdfDocument(buf);
    const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
    copiedPages.forEach((page) => merged.addPage(page));
  }
  const bytes = await merged.save({ useObjectStreams: true });
  return { bytes: new Uint8Array(bytes), pageCount: merged.getPageCount() };
}

/**
 * Parses page range expressions like "1-3, 5, 7-8" into sorted unique 0-based page indices.
 */
export function parsePageRanges(spec: string, totalPages: number): number[] {
  const clean = spec.trim();
  if (!clean) {
    throw new Error("Please enter page numbers like 1-3, 5.");
  }
  const indices = new Set<number>();
  for (const token of clean.split(",")) {
    const part = token.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < start || end > totalPages) {
        throw new Error(`Page range "${part}" is outside 1–${totalPages}.`);
      }
      for (let p = start; p <= end; p++) indices.add(p - 1);
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > totalPages) {
        throw new Error(`Page ${p} does not exist (PDF has ${totalPages} pages).`);
      }
      indices.add(p - 1);
    } else {
      throw new Error(`Could not understand page "${part}". Use numbers like 1-3, 5.`);
    }
  }
  if (indices.size === 0) {
    throw new Error("Please choose at least one page.");
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export async function splitPdfBuffer(
  bytes: Uint8Array,
  mode: "all" | "ranges",
  rangeSpec = ""
): Promise<{ outputBytes: Uint8Array; isZip: boolean; fileCount: number; pageCount: number }> {
  const source = await loadPdfDocument(bytes);
  const totalPages = source.getPageCount();

  if (mode === "ranges") {
    const indices = parsePageRanges(rangeSpec, totalPages);
    const outDoc = await PDFDocument.create();
    const pages = await outDoc.copyPages(source, indices);
    pages.forEach((p) => outDoc.addPage(p));
    const saved = new Uint8Array(await outDoc.save({ useObjectStreams: true }));
    return {
      outputBytes: saved,
      isZip: false,
      fileCount: 1,
      pageCount: indices.length,
    };
  }

  if (totalPages === 1) {
    const single = new Uint8Array(await source.save({ useObjectStreams: true }));
    return { outputBytes: single, isZip: false, fileCount: 1, pageCount: 1 };
  }

  const zipItems: Array<{ name: string; bytes: Uint8Array }> = [];
  for (let i = 0; i < totalPages; i++) {
    const pageDoc = await PDFDocument.create();
    const [copied] = await pageDoc.copyPages(source, [i]);
    pageDoc.addPage(copied);
    const pageBytes = new Uint8Array(await pageDoc.save({ useObjectStreams: true }));
    zipItems.push({
      name: `page-${String(i + 1).padStart(3, "0")}.pdf`,
      bytes: pageBytes,
    });
  }

  const zipBytes = await createZipArchive(zipItems, "balanced");
  return {
    outputBytes: zipBytes,
    isZip: true,
    fileCount: totalPages,
    pageCount: totalPages,
  };
}

export async function rotatePdfBuffer(
  bytes: Uint8Array,
  angle: 90 | 180 | 270,
  pageRangeSpec?: string
): Promise<{ bytes: Uint8Array; rotatedCount: number; totalPages: number }> {
  const doc = await loadPdfDocument(bytes);
  const totalPages = doc.getPageCount();
  const targetIndices = pageRangeSpec?.trim()
    ? parsePageRanges(pageRangeSpec, totalPages)
    : doc.getPageIndices();

  for (const idx of targetIndices) {
    const page = doc.getPage(idx);
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }

  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return {
    bytes: outBytes,
    rotatedCount: targetIndices.length,
    totalPages,
  };
}

export async function imagesToPdfBuffers(
  images: Array<{ bytes: Uint8Array; name: string }>,
  pageSize: "fit" | "a4" | "letter"
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (images.length === 0) {
    throw new Error("Please choose at least one image.");
  }
  const doc = await PDFDocument.create();

  for (const item of images) {
    const fmt = detectImageFormat(item.bytes, item.name);
    if (!fmt) {
      throw new Error(`${item.name} does not look like a supported image.`);
    }

    let embedded;
    if (fmt === "jpg") {
      embedded = await doc.embedJpg(item.bytes);
    } else if (fmt === "png") {
      embedded = await doc.embedPng(item.bytes);
    } else {
      throw new Error(
        `Please convert ${item.name} to JPG or PNG first (or use Photos tools in Toolbox).`
      );
    }

    const imgW = embedded.width;
    const imgH = embedded.height;

    if (pageSize === "fit") {
      const page = doc.addPage([imgW, imgH]);
      page.drawImage(embedded, { x: 0, y: 0, width: imgW, height: imgH });
    } else {
      const [pw, ph] = pageSize === "a4" ? [595.28, 841.89] : [612, 792];
      const page = doc.addPage([pw, ph]);
      const margin = 28;
      const maxW = pw - margin * 2;
      const maxH = ph - margin * 2;
      const scale = Math.min(maxW / imgW, maxH / imgH, 1);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      page.drawImage(embedded, {
        x: (pw - drawW) / 2,
        y: (ph - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes: outBytes, pageCount: doc.getPageCount() };
}

export async function extractPdfText(
  bytes: Uint8Array
): Promise<{ pages: string[]; fullText: string; pageCount: number }> {
  assertPdfBytes(bytes);
  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const loadingTask = pdfjs.getDocument({
    data: copy,
    useWorkerFetch: false,
  });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => ("str" in item ? item.str : "")).filter(Boolean);
    pages.push(strings.join(" ").replace(/\s+/g, " ").trim());
  }

  const fullText = pages
    .map((text, idx) => (pages.length > 1 ? `--- Page ${idx + 1} ---\n${text}` : text))
    .join("\n\n");

  return {
    pages,
    fullText,
    pageCount: pdf.numPages,
  };
}

export async function renderPdfToImages(
  bytes: Uint8Array,
  format: "png" | "jpg",
  scale = 1.5
): Promise<{
  outputBytes: Uint8Array;
  isZip: boolean;
  pageCount: number;
  previewDataUrl?: string;
}> {
  assertPdfBytes(bytes);
  if (typeof document === "undefined") {
    throw new Error("Rendering PDF pages to images requires a browser or desktop window.");
  }

  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const pdf = await pdfjs.getDocument({
    data: copy,
    useWorkerFetch: false,
  }).promise;

  const mime = format === "jpg" ? "image/jpeg" : "image/png";
  const rendered: Array<{ name: string; bytes: Uint8Array }> = [];
  let previewDataUrl: string | undefined;

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    if (i === 1) {
      previewDataUrl = canvas.toDataURL(mime, 0.9);
    }
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Could not encode rendered PDF page."))),
        mime,
        0.9
      );
    });
    rendered.push({
      name: `page-${String(i).padStart(3, "0")}.${format}`,
      bytes: new Uint8Array(await blob.arrayBuffer()),
    });
  }

  if (rendered.length === 1) {
    return {
      outputBytes: rendered[0].bytes,
      isZip: false,
      pageCount: 1,
      previewDataUrl,
    };
  }

  const zipBytes = await createZipArchive(rendered, "balanced");
  return {
    outputBytes: zipBytes,
    isZip: true,
    pageCount: rendered.length,
    previewDataUrl,
  };
}

export async function compressPdfBuffer(
  bytes: Uint8Array,
  preset: "smallest" | "balanced" | "best"
): Promise<{ bytes: Uint8Array; pageCount: number; method: string }> {
  const doc = await loadPdfDocument(bytes);
  // Strip verbose document metadata and repack with object streams
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setProducer("Toolbox");
  doc.setCreator("Toolbox");

  const losslessBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  const pageCount = doc.getPageCount();

  // In browser/Tauri webview, for Smallest/Balanced we can also try raster-repacking and pick smaller
  if (typeof document !== "undefined" && preset !== "best") {
    const scale = preset === "smallest" ? 1.0 : 1.35;
    const quality = preset === "smallest" ? 0.55 : 0.75;
    const pdfjs = await getPdfJs();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const pdf = await pdfjs.getDocument({
      data: copy,
      useWorkerFetch: false,
    }).promise;

    const rasterDoc = await PDFDocument.create();
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", quality)
      );
      if (!blob) break;
      const jpgBytes = new Uint8Array(await blob.arrayBuffer());
      const embedded = await rasterDoc.embedJpg(jpgBytes);
      const origViewport = page.getViewport({ scale: 1.0 });
      const outPage = rasterDoc.addPage([origViewport.width, origViewport.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: origViewport.width,
        height: origViewport.height,
      });
    }

    if (rasterDoc.getPageCount() === pdf.numPages) {
      const rasterBytes = new Uint8Array(await rasterDoc.save({ useObjectStreams: true }));
      if (rasterBytes.byteLength < losslessBytes.byteLength) {
        return { bytes: rasterBytes, pageCount, method: "recompressed" };
      }
    }
  }

  return { bytes: losslessBytes, pageCount, method: "lossless" };
}
