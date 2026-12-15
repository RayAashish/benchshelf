import { isTauri } from "../runtime/env";

export interface OcrResult {
  text: string;
  confidence: number;
  language: string;
  wordCount: number;
}

export interface OcrSensitiveBox {
  text: string;
  kind: "email" | "phone" | "number";
  x: number;
  y: number;
  width: number;
  height: number;
}

const KNOWN_LANGUAGE_NAMES: Record<string, string> = {
  eng: "English",
  spa: "Spanish",
  fra: "French",
  deu: "German",
  ita: "Italian",
  por: "Portuguese",
  hin: "Hindi",
};

export function formatOcrLanguageName(code: string): string {
  return KNOWN_LANGUAGE_NAMES[code] ?? code.toUpperCase();
}

function isNodeRuntime(): boolean {
  return (
    typeof process !== "undefined" &&
    Boolean(process.versions?.node) &&
    typeof window === "undefined"
  );
}

/**
 * Lists locally bundled OCR language packs under `public/ocr/` (never calls remote CDNs).
 */
export async function listAvailableOcrLanguages(): Promise<string[]> {
  if (isNodeRuntime()) {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const ocrDir = path.join(process.cwd(), "public", "ocr");
    if (!fs.existsSync(ocrDir)) return ["eng"];
    const packs = fs
      .readdirSync(ocrDir)
      .filter((f) => f.endsWith(".traineddata.gz"))
      .map((f) => f.replace(/\.traineddata\.gz$/, ""));
    return packs.length > 0 ? packs : ["eng"];
  }
  return ["eng"];
}

async function createOfflineOcrWorker(
  language: string,
  onProgress?: (percent: number, status: string) => void
) {
  const { createWorker } = await import("tesseract.js");
  let workerOpts: Record<string, unknown>;
  if (isNodeRuntime()) {
    const path = await import("node:path");
    const fs = await import("node:fs");
    const ocrDir = path.join(process.cwd(), "public", "ocr");
    if (!fs.existsSync(path.join(ocrDir, `${language}.traineddata.gz`))) {
      throw new Error(
        `Offline OCR language pack "${language}" was not found in public/ocr/. Run pnpm prepare:assets first.`
      );
    }
    workerOpts = {
      langPath: ocrDir,
      gzip: true,
      cacheMethod: "none",
      logger: (msg: { status?: string; progress?: number }) => {
        if (onProgress && typeof msg.progress === "number") {
          onProgress(Math.round(msg.progress * 100), msg.status ?? "Reading text");
        }
      },
    };
  } else {
    const baseUrl = typeof window !== "undefined" ? `${window.location.origin}/ocr` : "/ocr";
    workerOpts = {
      workerPath: `${baseUrl}/worker.min.js`,
      corePath: `${baseUrl}/tesseract-core-simd-lstm.wasm.js`,
      langPath: baseUrl,
      workerBlobURL: isTauri() ? false : false,
      gzip: true,
      cacheMethod: "none",
      logger: (msg: { status?: string; progress?: number }) => {
        if (onProgress && typeof msg.progress === "number") {
          onProgress(Math.round(msg.progress * 100), msg.status ?? "Reading text");
        }
      },
    };
  }
  return createWorker(language, 1, workerOpts);
}

/**
 * Runs offline optical character recognition via locally bundled `tesseract.js` assets.
 * Zero CDN requests are permitted or triggered.
 */
export async function extractTextFromImageOffline(
  imageBytes: Uint8Array,
  options: {
    language?: string;
    onProgress?: (percent: number, status: string) => void;
  } = {}
): Promise<OcrResult> {
  if (imageBytes.byteLength === 0) {
    throw new Error("That image file is empty.");
  }
  const language = options.language || "eng";
  const worker = await createOfflineOcrWorker(language, options.onProgress);
  try {
    const input = isNodeRuntime()
      ? Buffer.from(imageBytes)
      : new Blob([new Uint8Array(imageBytes).buffer]);
    const result = await worker.recognize(input as Parameters<typeof worker.recognize>[0]);
    const text = result.data.text.trim();
    const confidence = Math.round(result.data.confidence ?? 0);
    const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
    return { text, confidence, language, wordCount };
  } catch (err) {
    throw new Error(
      err instanceof Error ? err.message : "Could not read text from that image offline."
    );
  } finally {
    await worker.terminate();
  }
}

export function classifySensitiveToken(token: string): "email" | "phone" | "number" | null {
  const clean = token.trim();
  if (!clean) return null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(clean)) return "email";
  const digits = clean.replace(/[\s\-().+]/g, "");
  if (/^\d{7,15}$/.test(digits)) return "phone";
  if (/\d{4,}/.test(clean)) return "number";
  return null;
}

/** Detects bounding boxes for likely emails, phone numbers, or multi-digit IDs completely offline. */
export async function detectSensitiveBoxesOffline(
  imageBytes: Uint8Array,
  language = "eng"
): Promise<OcrSensitiveBox[]> {
  if (imageBytes.byteLength === 0) {
    throw new Error("That image file is empty.");
  }
  const worker = await createOfflineOcrWorker(language);
  try {
    const input = isNodeRuntime()
      ? Buffer.from(imageBytes)
      : new Blob([new Uint8Array(imageBytes).buffer]);
    const result = await worker.recognize(input as Parameters<typeof worker.recognize>[0]);
    const words = (
      result.data as unknown as {
        words?: Array<{ text?: string; bbox?: { x0: number; y0: number; x1: number; y1: number } }>;
      }
    ).words;
    if (!Array.isArray(words)) return [];
    const boxes: OcrSensitiveBox[] = [];
    for (const w of words) {
      const txt = w.text ?? "";
      const kind = classifySensitiveToken(txt);
      if (kind && w.bbox) {
        boxes.push({
          text: txt,
          kind,
          x: Math.max(0, w.bbox.x0 - 4),
          y: Math.max(0, w.bbox.y0 - 4),
          width: Math.max(8, w.bbox.x1 - w.bbox.x0 + 8),
          height: Math.max(8, w.bbox.y1 - w.bbox.y0 + 8),
        });
      }
    }
    return boxes;
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Could not scan image text offline.");
  } finally {
    await worker.terminate();
  }
}
