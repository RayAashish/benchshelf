import { PDFDocument, PDFName, StandardFonts, degrees, rgb } from "pdf-lib";
import { isTauri } from "../runtime/env";
import { assertPdfBytes, getPdfJs, loadPdfDocument, parsePageRanges } from "./pdfEngine";

export interface PdfInspectionResult {
  version: string;
  pageCount: number;
  objectCount: number;
  isEncrypted: boolean;
  title?: string;
  author?: string;
  creator?: string;
  producer?: string;
  fonts: string[];
  colorSpaces: string[];
  attachments: Array<{ name: string; bytesLength: number }>;
  contentStreamBytes: number;
  totalBytes: number;
  pageSizes: Array<{ page: number; widthPt: number; heightPt: number }>;
}

/**
 * Deep structural inspection via Rust `lopdf` in desktop mode,
 * with clean pure-JS `pdf-lib` + header parser fallback.
 */
export async function inspectPdfDeep(bytes: Uint8Array): Promise<PdfInspectionResult> {
  assertPdfBytes(bytes);

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<PdfInspectionResult>("inspect_pdf_structure", {
      bytes: Array.from(bytes),
    });
  }

  const headerText = new TextDecoder("latin1").decode(bytes.subarray(0, 32));
  const verMatch = headerText.match(/%PDF-(\d\.\d)/);
  const version = verMatch ? verMatch[1] : "1.4";
  const rawLatin = new TextDecoder("latin1").decode(bytes);
  const isEncrypted = /\/Encrypt\s/.test(rawLatin);

  const fontMatches = [...rawLatin.matchAll(/\/BaseFont\s*\/([^\s/<>[\]()]+)/g)].map((m) => m[1]);
  const colorSpaceCandidates = [
    "DeviceRGB",
    "DeviceCMYK",
    "DeviceGray",
    "ICCBased",
    "Separation",
    "CalRGB",
  ];
  const colorSpaces = colorSpaceCandidates.filter((cs) => rawLatin.includes(`/${cs}`));
  const streamLengths = [...rawLatin.matchAll(/\/Length\s+(\d+)/g)].reduce(
    (sum, m) => sum + (Number(m[1]) || 0),
    0
  );
  const objMatches = rawLatin.match(/\b\d+\s+\d+\s+obj\b/g) ?? [];

  let pageCount = 0;
  let title: string | undefined;
  let author: string | undefined;
  let creator: string | undefined;
  let producer: string | undefined;
  const pageSizes: Array<{ page: number; widthPt: number; heightPt: number }> = [];

  if (!isEncrypted) {
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      pageCount = doc.getPageCount();
      title = doc.getTitle() || undefined;
      author = doc.getAuthor() || undefined;
      creator = doc.getCreator() || undefined;
      producer = doc.getProducer() || undefined;
      doc.getPages().forEach((p, idx) => {
        const s = p.getSize();
        pageSizes.push({
          page: idx + 1,
          widthPt: Math.round(s.width),
          heightPt: Math.round(s.height),
        });
      });
    } catch {
      pageCount = (rawLatin.match(/\/Type\s*\/Page\b/g) ?? []).length;
    }
  } else {
    pageCount = (rawLatin.match(/\/Type\s*\/Page\b/g) ?? []).length;
  }

  return {
    version,
    pageCount,
    objectCount: objMatches.length,
    isEncrypted,
    title,
    author,
    creator,
    producer,
    fonts: Array.from(new Set(fontMatches)),
    colorSpaces: colorSpaces.length > 0 ? colorSpaces : ["DeviceRGB"],
    attachments: [],
    contentStreamBytes: streamLengths,
    totalBytes: bytes.byteLength,
    pageSizes,
  };
}

export async function extractPdfAttachmentsNative(
  bytes: Uint8Array
): Promise<Array<{ name: string; bytes: Uint8Array }>> {
  assertPdfBytes(bytes);
  if (!isTauri()) return [];
  const { invoke } = await import("@tauri-apps/api/core");
  const list = await invoke<Array<{ name: string; bytes: number[] }>>("extract_pdf_attachments", {
    bytes: Array.from(bytes),
  });
  return list.map((item) => ({ name: item.name, bytes: new Uint8Array(item.bytes) }));
}

export type QpdfSecurityAction =
  | { action: "protect"; userPassword: string; ownerPassword: string }
  | { action: "unlock"; password: string }
  | {
      action: "restrict";
      ownerPassword: string;
      allowPrint: boolean;
      allowModify: boolean;
      allowExtract: boolean;
    }
  | {
      action: "change-password";
      currentPassword: string;
      newUserPassword: string;
      newOwnerPassword: string;
    };

/**
 * Runs curated PDF encryption/decryption/permission actions through the bundled `qpdf` sidecar.
 * Zero password guessing or cracking is ever supported.
 */
export async function runPdfSecurityWithQpdf(
  bytes: Uint8Array,
  spec: QpdfSecurityAction
): Promise<Uint8Array> {
  assertPdfBytes(bytes);
  if (spec.action === "unlock" && !spec.password) {
    throw new Error("Please enter the PDF's current password to unlock it.");
  }
  if (spec.action === "protect" && !spec.userPassword && !spec.ownerPassword) {
    throw new Error("Please enter a password to protect this PDF.");
  }
  if (!isTauri()) {
    throw new Error("PDF encryption and qpdf password controls require the desktop app.");
  }
  const { invoke } = await import("@tauri-apps/api/core");
  const out = await invoke<number[]>("qpdf_security", {
    req: {
      bytes: Array.from(bytes),
      ...spec,
    },
  });
  return new Uint8Array(out);
}

/** Page reorder / extract / delete / reverse / duplicate operations via `pdf-lib`. */
export async function rebuildPdfPageOrder(
  bytes: Uint8Array,
  pageIndicesZeroBased: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await loadPdfDocument(bytes);
  if (pageIndicesZeroBased.length === 0) {
    throw new Error("Resulting PDF must contain at least one page.");
  }
  const max = src.getPageCount();
  for (const idx of pageIndicesZeroBased) {
    if (idx < 0 || idx >= max) throw new Error(`Invalid page selection index ${idx + 1}.`);
  }
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  out.setCreator("Benchshelf");
  const copied = await out.copyPages(src, pageIndicesZeroBased);
  for (const p of copied) out.addPage(p);
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

export async function reversePdfPages(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const count = doc.getPageCount();
  const rev = Array.from({ length: count }, (_, i) => count - 1 - i);
  return rebuildPdfPageOrder(bytes, rev);
}

export async function deletePdfPages(
  bytes: Uint8Array,
  rangeSpec: string
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const total = doc.getPageCount();
  const removeSet = new Set(parsePageRanges(rangeSpec, total));
  const keep = Array.from({ length: total }, (_, i) => i).filter((i) => !removeSet.has(i));
  if (keep.length === 0) {
    throw new Error("Cannot delete every page in the document.");
  }
  return rebuildPdfPageOrder(bytes, keep);
}

export async function extractOddOrEvenPdfPages(
  bytes: Uint8Array,
  parity: "odd" | "even"
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const indices = doc
    .getPageIndices()
    .filter((idx) => (parity === "odd" ? idx % 2 === 0 : idx % 2 === 1));
  if (indices.length === 0) {
    throw new Error(`This document has no ${parity} pages to extract.`);
  }
  return rebuildPdfPageOrder(bytes, indices);
}

export async function duplicatePdfPages(
  bytes: Uint8Array,
  copies = 2,
  mode: "whole-doc" | "each-page" = "whole-doc"
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const safeCopies = Math.max(2, Math.min(20, Math.round(copies)));
  const indices = doc.getPageIndices();
  const sequence: number[] = [];
  if (mode === "each-page") {
    for (const idx of indices) {
      for (let c = 0; c < safeCopies; c++) sequence.push(idx);
    }
  } else {
    for (let c = 0; c < safeCopies; c++) sequence.push(...indices);
  }
  return rebuildPdfPageOrder(bytes, sequence);
}

export async function interleaveTwoPdfs(
  bytesA: Uint8Array,
  bytesB: Uint8Array,
  reverseSecond = false
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const docA = await loadPdfDocument(bytesA);
  const docB = await loadPdfDocument(bytesB);
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  const pagesA = await out.copyPages(docA, docA.getPageIndices());
  const indicesB = reverseSecond ? [...docB.getPageIndices()].reverse() : docB.getPageIndices();
  const pagesB = await out.copyPages(docB, indicesB);
  const maxLen = Math.max(pagesA.length, pagesB.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < pagesA.length) out.addPage(pagesA[i]);
    if (i < pagesB.length) out.addPage(pagesB[i]);
  }
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

function ensureEmbeddableContents(doc: PDFDocument): void {
  for (const p of doc.getPages()) {
    if (!p.node.get(PDFName.of("Contents"))) {
      p.drawRectangle({ x: 0, y: 0, width: 0.01, height: 0.01, opacity: 0 });
    }
  }
}

export async function cropOrResizePdfPages(
  bytes: Uint8Array,
  options:
    | {
        kind: "crop";
        marginLeftPt: number;
        marginRightPt: number;
        marginTopPt: number;
        marginBottomPt: number;
      }
    | {
        kind: "margins";
        padLeftPt: number;
        padRightPt: number;
        padTopPt: number;
        padBottomPt: number;
      }
    | { kind: "resize"; targetWidthPt: number; targetHeightPt: number }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);

  if (options.kind === "crop") {
    for (const p of doc.getPages()) {
      const { width, height } = p.getSize();
      const x = Math.max(0, options.marginLeftPt);
      const y = Math.max(0, options.marginBottomPt);
      const w = Math.max(36, width - options.marginLeftPt - options.marginRightPt);
      const h = Math.max(36, height - options.marginTopPt - options.marginBottomPt);
      p.setCropBox(x, y, w, h);
    }
    return {
      bytes: new Uint8Array(await doc.save({ useObjectStreams: true })),
      pageCount: doc.getPageCount(),
    };
  }

  ensureEmbeddableContents(doc);
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  const embeddedPages = await out.embedPdf(doc, doc.getPageIndices());

  for (const emb of embeddedPages) {
    if (options.kind === "margins") {
      const nw = emb.width + options.padLeftPt + options.padRightPt;
      const nh = emb.height + options.padTopPt + options.padBottomPt;
      const page = out.addPage([Math.max(72, nw), Math.max(72, nh)]);
      page.drawPage(emb, { x: options.padLeftPt, y: options.padBottomPt });
    } else {
      const page = out.addPage([options.targetWidthPt, options.targetHeightPt]);
      const scale = Math.min(
        options.targetWidthPt / emb.width,
        options.targetHeightPt / emb.height
      );
      const dw = emb.width * scale;
      const dh = emb.height * scale;
      page.drawPage(emb, {
        x: (options.targetWidthPt - dw) / 2,
        y: (options.targetHeightPt - dh) / 2,
        width: dw,
        height: dh,
      });
    }
  }
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

export async function arrangePdfNUp(
  bytes: Uint8Array,
  perSheet: 2 | 4 | 6 = 2
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  ensureEmbeddableContents(doc);
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  const embedded = await out.embedPdf(doc, doc.getPageIndices());
  // Use Landscape A4 for 2-up, Portrait A4 for 4-up / 6-up
  const [sheetW, sheetH] = perSheet === 2 ? [841.89, 595.28] : [595.28, 841.89];
  const [cols, rows] = perSheet === 2 ? [2, 1] : perSheet === 4 ? [2, 2] : [2, 3];
  const cellW = sheetW / cols;
  const cellH = sheetH / rows;
  const pad = 12;

  for (let i = 0; i < embedded.length; i += perSheet) {
    const sheet = out.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < perSheet && i + slot < embedded.length; slot++) {
      const col = slot % cols;
      const rowFromTop = Math.floor(slot / cols);
      const emb = embedded[i + slot];
      const scale = Math.min((cellW - pad * 2) / emb.width, (cellH - pad * 2) / emb.height);
      const dw = emb.width * scale;
      const dh = emb.height * scale;
      const x = col * cellW + (cellW - dw) / 2;
      const y = sheetH - (rowFromTop + 1) * cellH + (cellH - dh) / 2;
      sheet.drawPage(emb, { x, y, width: dw, height: dh });
    }
  }
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

export function computeBookletPageOrder(pageCount: number): Array<number | null> {
  const paddedCount = Math.ceil(pageCount / 4) * 4;
  const order: Array<number | null> = [];
  let left = 1;
  let right = paddedCount;
  while (left < right) {
    order.push(right <= pageCount ? right - 1 : null);
    order.push(left <= pageCount ? left - 1 : null);
    left++;
    right--;
    order.push(left <= pageCount ? left - 1 : null);
    order.push(right <= pageCount ? right - 1 : null);
    left++;
    right--;
  }
  return order;
}

export async function createPdfBooklet(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  ensureEmbeddableContents(doc);
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  const embedded = await out.embedPdf(doc, doc.getPageIndices());
  const order = computeBookletPageOrder(embedded.length);
  const [sheetW, sheetH] = [841.89, 595.28]; // A4 landscape
  const halfW = sheetW / 2;

  for (let i = 0; i < order.length; i += 2) {
    const sheet = out.addPage([sheetW, sheetH]);
    const leftIdx = order[i];
    const rightIdx = order[i + 1];
    for (const [slotIdx, xBase] of [
      [leftIdx, 0],
      [rightIdx, halfW],
    ] as const) {
      if (slotIdx === null) continue;
      const emb = embedded[slotIdx];
      const scale = Math.min((halfW - 24) / emb.width, (sheetH - 24) / emb.height);
      const dw = emb.width * scale;
      const dh = emb.height * scale;
      sheet.drawPage(emb, {
        x: xBase + (halfW - dw) / 2,
        y: (sheetH - dh) / 2,
        width: dw,
        height: dh,
      });
    }
  }
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

export async function stampPdfTextOverlays(
  bytes: Uint8Array,
  spec:
    | {
        kind: "page-numbers";
        format?: "number" | "page-of-total";
        position?: "bottom-center" | "bottom-right";
      }
    | { kind: "header-footer"; headerText?: string; footerText?: string }
    | { kind: "date"; dateText: string }
    | { kind: "bates"; prefix: string; startNumber: number; digits?: number }
    | { kind: "watermark"; text: string; opacity?: number; angleDeg?: number }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();
  const total = pages.length;

  pages.forEach((page, i) => {
    const { width, height } = page.getSize();
    if (spec.kind === "page-numbers") {
      const label = spec.format === "page-of-total" ? `Page ${i + 1} of ${total}` : `${i + 1}`;
      const textW = font.widthOfTextAtSize(label, 10);
      const x = spec.position === "bottom-right" ? width - 36 - textW : (width - textW) / 2;
      page.drawText(label, { x, y: 20, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
    } else if (spec.kind === "header-footer") {
      if (spec.headerText?.trim()) {
        page.drawText(spec.headerText.trim(), {
          x: 36,
          y: height - 28,
          size: 10,
          font,
          color: rgb(0.35, 0.35, 0.35),
        });
      }
      if (spec.footerText?.trim()) {
        page.drawText(spec.footerText.trim(), {
          x: 36,
          y: 20,
          size: 10,
          font,
          color: rgb(0.35, 0.35, 0.35),
        });
      }
    } else if (spec.kind === "date") {
      const txt = spec.dateText.trim();
      const tw = font.widthOfTextAtSize(txt, 10);
      page.drawText(txt, {
        x: width - 36 - tw,
        y: height - 28,
        size: 10,
        font,
        color: rgb(0.25, 0.25, 0.25),
      });
    } else if (spec.kind === "bates") {
      const digits = Math.max(3, Math.min(10, spec.digits ?? 6));
      const num = String(spec.startNumber + i).padStart(digits, "0");
      const txt = `${spec.prefix}${num}`;
      const tw = font.widthOfTextAtSize(txt, 10);
      page.drawText(txt, { x: width - 36 - tw, y: 20, size: 10, font, color: rgb(0.2, 0.2, 0.25) });
    } else if (spec.kind === "watermark") {
      const label = spec.text.trim() || "CONFIDENTIAL";
      const size = Math.max(24, Math.min(64, width / 11));
      const tw = font.widthOfTextAtSize(label, size);
      page.drawText(label, {
        x: Math.max(24, (width - tw * 0.7) / 2),
        y: height * 0.42,
        size,
        font,
        color: rgb(0.45, 0.45, 0.5),
        opacity: Math.max(0.08, Math.min(0.85, spec.opacity ?? 0.25)),
        rotate: degrees(spec.angleDeg ?? 35),
      });
    }
  });

  return { bytes: new Uint8Array(await doc.save({ useObjectStreams: true })), pageCount: total };
}

export async function stripPdfMetadata(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setCreator("");
  doc.setProducer("");
  return {
    bytes: new Uint8Array(await doc.save({ useObjectStreams: true })),
    pageCount: doc.getPageCount(),
  };
}

export async function annotateSignOrRedactPdf(
  bytes: Uint8Array,
  actions: Array<
    | { type: "text"; pageOneBased: number; xPt: number; yPt: number; text: string; size?: number }
    | {
        type: "highlight";
        pageOneBased: number;
        xPt: number;
        yPt: number;
        widthPt: number;
        heightPt: number;
      }
    | {
        type: "redact";
        pageOneBased: number;
        xPt: number;
        yPt: number;
        widthPt: number;
        heightPt: number;
      }
    | {
        type: "image";
        pageOneBased: number;
        xPt: number;
        yPt: number;
        widthPt: number;
        heightPt: number;
        imageBytes: Uint8Array;
      }
  >
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await loadPdfDocument(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();

  for (const act of actions) {
    const page = pages[act.pageOneBased - 1];
    if (!page) continue;
    if (act.type === "text") {
      page.drawText(act.text, {
        x: act.xPt,
        y: act.yPt,
        size: act.size ?? 13,
        font,
        color: rgb(0.1, 0.1, 0.12),
      });
    } else if (act.type === "highlight") {
      page.drawRectangle({
        x: act.xPt,
        y: act.yPt,
        width: act.widthPt,
        height: act.heightPt,
        color: rgb(1, 0.92, 0.3),
        opacity: 0.45,
      });
    } else if (act.type === "redact") {
      page.drawRectangle({
        x: act.xPt,
        y: act.yPt,
        width: act.widthPt,
        height: act.heightPt,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
    } else if (act.type === "image") {
      const isPng = act.imageBytes[0] === 0x89 && act.imageBytes[1] === 0x50;
      const emb = isPng ? await doc.embedPng(act.imageBytes) : await doc.embedJpg(act.imageBytes);
      page.drawImage(emb, {
        x: act.xPt,
        y: act.yPt,
        width: act.widthPt,
        height: act.heightPt,
      });
    }
  }
  return {
    bytes: new Uint8Array(await doc.save({ useObjectStreams: true })),
    pageCount: pages.length,
  };
}

/** Flattens PDF annotations / form fields or rasterizes pages securely (used by Flatten & True Redact). */
export async function flattenOrRasterizePdf(
  bytes: Uint8Array,
  rasterizePages = false
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!rasterizePages) {
    const doc = await loadPdfDocument(bytes);
    try {
      doc.getForm().flatten();
    } catch {
      // PDF has no interactive AcroForm fields
    }
    return {
      bytes: new Uint8Array(await doc.save({ useObjectStreams: true })),
      pageCount: doc.getPageCount(),
    };
  }

  assertPdfBytes(bytes);
  if (typeof document === "undefined") {
    throw new Error("Rasterizing PDF pages requires a browser canvas or the desktop window.");
  }
  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const pdf = await pdfjs.getDocument({ data: copy, useWorkerFetch: false }).promise;
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const orig = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Render failed."))),
        "image/jpeg",
        0.92
      );
    });
    const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    const outPage = out.addPage([orig.width, orig.height]);
    outPage.drawImage(jpg, { x: 0, y: 0, width: orig.width, height: orig.height });
  }
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

/** Detects near-empty pages in a PDF using text stream content (and optional canvas ink check). */
export async function detectBlankPdfPageNumbers(bytes: Uint8Array): Promise<number[]> {
  assertPdfBytes(bytes);
  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const pdf = await pdfjs.getDocument({ data: copy, useWorkerFetch: false }).promise;
  const blankPages: number[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    const hasText = tc.items.some((it) => "str" in it && it.str.trim().length > 0);
    if (hasText) continue;

    if (typeof document !== "undefined") {
      const vp = page.getViewport({ scale: 0.35 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(4, Math.floor(vp.width));
      canvas.height = Math.max(4, Math.floor(vp.height));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
        const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let darkCount = 0;
        for (let k = 0; k < px.length; k += 4) {
          if (px[k] < 245 || px[k + 1] < 245 || px[k + 2] < 245) {
            darkCount++;
            if (darkCount > 15) break;
          }
        }
        if (darkCount <= 15) blankPages.push(i);
        continue;
      }
    }
    blankPages.push(i);
  }
  return blankPages;
}

export async function renderPdfToHtmlString(
  bytes: Uint8Array
): Promise<{ html: string; pageCount: number }> {
  const { extractPdfText } = await import("./pdfEngine");
  const res = await extractPdfText(bytes);
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const sections = res.pages
    .map(
      (pageText, idx) =>
        `<section data-page="${idx + 1}">\n  <h2>Page ${idx + 1}</h2>\n  <p>${esc(pageText || "(No extractable text)")}</p>\n</section>`
    )
    .join("\n");
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Extracted PDF Document</title></head>
<body>
${sections}
</body>
</html>`;
  return { html, pageCount: res.pageCount };
}
