import { unzipSync } from "fflate";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export interface DocumentPdfOptions {
  pageSize?: "a4" | "letter";
  fontSize?: number;
  marginPt?: number;
  title?: string;
}

interface TextBlock {
  kind: "h1" | "h2" | "h3" | "p" | "li" | "quote" | "code" | "hr";
  text: string;
}

const WIN_ANSI_REPLACEMENTS: Array<[RegExp, string]> = [
  [/[\u2018\u2019]/g, "'"],
  [/[\u201C\u201D]/g, '"'],
  [/\u2014/g, "--"],
  [/\u2013/g, "-"],
  [/\u2026/g, "..."],
  [/\u2022/g, "*"],
  [/\u00A0/g, " "],
];

function toWinAnsiSafe(text: string): string {
  let out = text;
  for (const [pat, rep] of WIN_ANSI_REPLACEMENTS) {
    out = out.replace(pat, rep);
  }
  // Strip non-WinAnsi characters cleanly so StandardFonts never throws encoding errors
  return out.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapLineToWidth(text: string, font: PDFFont, size: number, maxW: number): string[] {
  const safe = toWinAnsiSafe(text).trim();
  if (!safe) return [""];
  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxW) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, size) <= maxW) {
        current = word;
      } else {
        let chunk = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxW) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function renderBlocksToPdf(
  blocks: TextBlock[],
  options: DocumentPdfOptions = {},
  embeddedImages: Array<{ bytes: Uint8Array; name: string }> = []
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.create();
  doc.setProducer("Benchshelf");
  doc.setCreator("Benchshelf");
  if (options.title) doc.setTitle(toWinAnsiSafe(options.title));

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);

  const [pageW, pageH] = options.pageSize === "letter" ? [612, 792] : [595.28, 841.89];
  const margin = Math.max(24, Math.min(96, options.marginPt ?? 50));
  const baseFont = Math.max(9, Math.min(18, options.fontSize ?? 11));
  const usableW = pageW - margin * 2;

  let page = doc.addPage([pageW, pageH]);
  let cursorY = pageH - margin;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < margin) {
      page = doc.addPage([pageW, pageH]);
      cursorY = pageH - margin;
    }
  };

  for (const blk of blocks) {
    if (blk.kind === "hr") {
      ensureSpace(16);
      page.drawLine({
        start: { x: margin, y: cursorY - 6 },
        end: { x: pageW - margin, y: cursorY - 6 },
        thickness: 0.8,
        color: rgb(0.75, 0.75, 0.72),
      });
      cursorY -= 16;
      continue;
    }

    const size =
      blk.kind === "h1"
        ? baseFont + 9
        : blk.kind === "h2"
          ? baseFont + 5
          : blk.kind === "h3"
            ? baseFont + 2.5
            : blk.kind === "code"
              ? baseFont - 1
              : baseFont;
    const font =
      blk.kind === "h1" || blk.kind === "h2" || blk.kind === "h3"
        ? bold
        : blk.kind === "code"
          ? mono
          : regular;
    const indent = blk.kind === "li" || blk.kind === "quote" ? 16 : blk.kind === "code" ? 10 : 0;
    const prefix = blk.kind === "li" ? "* " : "";
    const wrapped = wrapLineToWidth(`${prefix}${blk.text}`, font, size, usableW - indent);
    const lineHeight = size * 1.45;

    for (let li = 0; li < wrapped.length; li++) {
      ensureSpace(lineHeight);
      if (blk.kind === "quote") {
        page.drawRectangle({
          x: margin + 4,
          y: cursorY - size * 0.85,
          width: 2.5,
          height: size * 1.1,
          color: rgb(0.35, 0.45, 0.85),
        });
      }
      page.drawText(wrapped[li], {
        x: margin + indent,
        y: cursorY - size,
        size,
        font,
        color:
          blk.kind === "code"
            ? rgb(0.15, 0.2, 0.3)
            : blk.kind === "quote"
              ? rgb(0.35, 0.35, 0.33)
              : rgb(0.1, 0.1, 0.1),
      });
      cursorY -= lineHeight;
    }
    cursorY -= blk.kind === "h1" ? 8 : 5;
  }

  for (const imgEntry of embeddedImages) {
    try {
      const isPng = imgEntry.bytes[0] === 0x89 && imgEntry.bytes[1] === 0x50;
      const isJpg = imgEntry.bytes[0] === 0xff && imgEntry.bytes[1] === 0xd8;
      if (!isPng && !isJpg) continue;
      const embedded = isPng
        ? await doc.embedPng(imgEntry.bytes)
        : await doc.embedJpg(imgEntry.bytes);
      const scale = Math.min(1, usableW / embedded.width, (pageH - margin * 2) / embedded.height);
      const dw = embedded.width * scale;
      const dh = embedded.height * scale;
      ensureSpace(dh + 12);
      page.drawImage(embedded, { x: margin, y: cursorY - dh, width: dw, height: dh });
      cursorY -= dh + 14;
    } catch {
      // Skip unsupported image formats embedded in archive
    }
  }

  const out = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes: out, pageCount: doc.getPageCount() };
}

export async function convertTextToPdf(
  text: string,
  options: DocumentPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!text.trim()) throw new Error("Please enter or load some text first.");
  const paragraphs = text.replace(/\r\n/g, "\n").split(/\n/);
  const blocks: TextBlock[] = paragraphs.map((line) => ({ kind: "p", text: line }));
  return renderBlocksToPdf(blocks, options);
}

export async function convertMarkdownToPdf(
  markdown: string,
  options: DocumentPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!markdown.trim()) throw new Error("Please enter or load Markdown content first.");
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: TextBlock[] = [];
  let inCode = false;

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      blocks.push({ kind: "code", text: line });
      continue;
    }
    if (/^---+$|^\*\*\*+$/.test(line.trim())) {
      blocks.push({ kind: "hr", text: "" });
    } else if (line.startsWith("### ")) {
      blocks.push({ kind: "h3", text: line.slice(4) });
    } else if (line.startsWith("## ")) {
      blocks.push({ kind: "h2", text: line.slice(3) });
    } else if (line.startsWith("# ")) {
      blocks.push({ kind: "h1", text: line.slice(2) });
    } else if (/^[-*+]\s+/.test(line.trim())) {
      blocks.push({ kind: "li", text: line.trim().replace(/^[-*+]\s+/, "") });
    } else if (line.trim().startsWith("> ")) {
      blocks.push({ kind: "quote", text: line.trim().slice(2) });
    } else {
      const stripped = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)").replace(/[*_`~]/g, "");
      if (stripped.trim()) blocks.push({ kind: "p", text: stripped });
    }
  }
  return renderBlocksToPdf(blocks, options);
}

export async function convertHtmlToPdf(
  html: string,
  options: DocumentPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!html.trim()) throw new Error("Please provide HTML markup first.");
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");

  const blocks: TextBlock[] = [];
  const tokenRegex = /<(h[1-3]|li|blockquote|pre|p|div)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const tag = match[1].toLowerCase();
    const inner = match[2]
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!inner) continue;
    const kind: TextBlock["kind"] =
      tag === "h1"
        ? "h1"
        : tag === "h2"
          ? "h2"
          : tag === "h3"
            ? "h3"
            : tag === "li"
              ? "li"
              : tag === "blockquote"
                ? "quote"
                : tag === "pre"
                  ? "code"
                  : "p";
    blocks.push({ kind, text: inner });
  }

  if (blocks.length === 0) {
    const fallbackText = cleaned
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!fallbackText) throw new Error("No visible text content was found in that HTML.");
    blocks.push({ kind: "p", text: fallbackText });
  }
  return renderBlocksToPdf(blocks, options);
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/**
 * Offline `.docx` (Word OpenXML ZIP archive) to clean text-flow + embedded image PDF converter.
 */
export async function convertDocxToPdf(
  docxBytes: Uint8Array,
  options: DocumentPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (docxBytes.byteLength < 30 || docxBytes[0] !== 0x50 || docxBytes[1] !== 0x4b) {
    throw new Error("That file does not look like a .docx Word document.");
  }
  const files = unzipSync(docxBytes);
  const docXmlRaw = files["word/document.xml"];
  if (!docXmlRaw) {
    throw new Error("Could not find word/document.xml inside that .docx file.");
  }
  const xml = new TextDecoder("utf-8").decode(docXmlRaw);
  const blocks: TextBlock[] = [];
  const pMatches = xml.match(/<w:p[\s\S]*?<\/w:p>/g) ?? [];

  for (const pXml of pMatches) {
    const isHeading1 = /w:val="Heading1"/i.test(pXml) || /w:val="Title"/i.test(pXml);
    const isHeading2 = /w:val="Heading2"/i.test(pXml) || /w:val="Subtitle"/i.test(pXml);
    const isList = /<w:numPr[\s>]/i.test(pXml);
    const runs = [...pXml.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((m) =>
      decodeXmlEntities(m[1])
    );
    const text = runs.join("").trim();
    if (!text) continue;
    blocks.push({
      kind: isHeading1 ? "h1" : isHeading2 ? "h2" : isList ? "li" : "p",
      text,
    });
  }

  const images = Object.entries(files)
    .filter(([name]) => name.startsWith("word/media/") && /\.(png|jpe?g)$/i.test(name))
    .map(([name, bytes]) => ({ name, bytes }));

  if (blocks.length === 0 && images.length === 0) {
    throw new Error("No readable paragraphs or images were found in that .docx document.");
  }
  return renderBlocksToPdf(blocks, options, images);
}

/**
 * Offline `.pptx` (PowerPoint OpenXML ZIP archive) slide-by-slide PDF converter.
 */
export async function convertPptxToPdf(
  pptxBytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number; slideCount: number }> {
  if (pptxBytes.byteLength < 30 || pptxBytes[0] !== 0x50 || pptxBytes[1] !== 0x4b) {
    throw new Error("That file does not look like a .pptx PowerPoint presentation.");
  }
  const files = unzipSync(pptxBytes);
  const slideKeys = Object.keys(files)
    .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      return na - nb;
    });

  if (slideKeys.length === 0) {
    throw new Error("No slides found inside that .pptx presentation.");
  }

  const doc = await PDFDocument.create();
  doc.setProducer("Benchshelf");
  doc.setCreator("Benchshelf");
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  // 16:9 widescreen slide page (960 × 540 pt)
  const slideW = 960;
  const slideH = 540;
  const margin = 56;

  for (let sIdx = 0; sIdx < slideKeys.length; sIdx++) {
    const xml = new TextDecoder("utf-8").decode(files[slideKeys[sIdx]]);
    const shapeMatches = xml.match(/<p:sp[\s\S]*?<\/p:sp>/g) ?? [];
    const lines: Array<{ text: string; isTitle: boolean }> = [];

    for (const sp of shapeMatches) {
      const isTitle = /type="ctrTitle"|type="title"/i.test(sp);
      const paras = sp.match(/<a:p[\s\S]*?<\/a:p>/g) ?? [];
      for (const p of paras) {
        const text = [...p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)]
          .map((m) => decodeXmlEntities(m[1]))
          .join("")
          .trim();
        if (text) lines.push({ text, isTitle });
      }
    }

    const page: PDFPage = doc.addPage([slideW, slideH]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: slideW,
      height: slideH,
      color: rgb(0.985, 0.985, 0.98),
    });
    page.drawText(`Slide ${sIdx + 1} / ${slideKeys.length}`, {
      x: slideW - 110,
      y: 22,
      size: 10,
      font: regular,
      color: rgb(0.45, 0.45, 0.43),
    });

    let cursorY = slideH - margin;
    for (const entry of lines) {
      const fSize = entry.isTitle ? 26 : 15;
      const f = entry.isTitle ? bold : regular;
      const wrapped = wrapLineToWidth(
        entry.isTitle ? entry.text : `* ${entry.text}`,
        f,
        fSize,
        slideW - margin * 2
      );
      for (const wLine of wrapped) {
        if (cursorY < 50) break;
        page.drawText(wLine, {
          x: margin,
          y: cursorY - fSize,
          size: fSize,
          font: f,
          color: rgb(0.11, 0.11, 0.11),
        });
        cursorY -= fSize * 1.45;
      }
      cursorY -= entry.isTitle ? 14 : 6;
    }
  }

  const out = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes: out, pageCount: doc.getPageCount(), slideCount: slideKeys.length };
}
