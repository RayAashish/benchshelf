import { useEffect, useState } from "react";
import {
  extractTextFromImageOffline,
  formatOcrLanguageName,
  listAvailableOcrLanguages,
} from "../../../core/engines/ocrEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  MoreOptions,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function OcrImageToTextView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [languages, setLanguages] = useState<string[]>(["eng"]);
  const [language, setLanguage] = useState<string>("eng");
  const [progressText, setProgressText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    text: string;
    confidence: number;
    wordCount: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void listAvailableOcrLanguages().then((langs) => {
      setLanguages(langs);
      if (langs.length > 0 && !langs.includes(language)) setLanguage(langs[0]);
    });
  }, [language]);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
    setCopied(false);
  }, [file, language]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please choose an image containing text first.");
      return;
    }
    setLoading(true);
    setError(null);
    setProgressText("Starting local OCR engine...");
    try {
      const bytes = await readToolboxFileBytes(file);
      const out = await extractTextFromImageOffline(bytes, {
        language,
        onProgress: (pct, status) => setProgressText(`${status} (${pct}%)`),
      });
      setResult(out);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not extract text from that image.");
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a photo or screenshot with text"
              subtitle="Supports PNG, JPG, WebP, and BMP — processed 100% offline"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <MoreOptions>
          <div className="space-y-2">
            <label htmlFor="ocr-lang" className="block text-sm font-medium text-[var(--text)]">
              OCR Language (bundled offline)
            </label>
            <select
              id="ocr-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            >
              {languages.map((code) => (
                <option key={code} value={code}>
                  {formatOcrLanguageName(code)} ({code})
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--muted)]">
              English (`eng`) is bundled directly inside Benchshelf. Additional languages can be
              added locally by placing `&lt;code&gt;.traineddata.gz` files in `public/ocr/` (see
              ARCHITECTURE.md).
            </p>
          </div>
        </MoreOptions>

        {progressText && <div className="text-xs text-[var(--muted)]">{progressText}</div>}

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Read text offline
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={
                result.text
                  ? `Done. Read ${result.wordCount} word(s) (${result.confidence}% confidence)`
                  : "Done. No readable text was detected in this image."
              }
              actionLabel={copied ? "Copied" : "Copy text"}
              onAction={() => {
                if (result.text) {
                  void navigator.clipboard?.writeText(result.text);
                  setCopied(true);
                }
              }}
              secondaryActionLabel={result.text ? "Save .txt" : undefined}
              onSecondaryAction={
                result.text
                  ? () =>
                      void saveOutputFile(
                        result.text,
                        replaceExtension(file?.name ?? "ocr", "txt", "-ocr"),
                        "text/plain"
                      )
                  : undefined
              }
            />

            <textarea
              readOnly
              aria-label="Extracted OCR text"
              rows={7}
              value={result.text}
              placeholder="No readable text detected."
              className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "ocr-image-to-text",
  name: "Image to text (OCR)",
  category: "images",
  description: "Read printed or screenshot text out of an image using bundled offline OCR.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".png", ".jpg", ".jpeg", ".webp", ".bmp"],
  keywords: ["ocr", "text", "image to text", "read text", "scan", "extract text", "offline"],
  guide: {
    whatItDoes:
      "Extracts editable English text from screenshots, scanned pages, and photos completely offline.",
    steps: [
      "Drop a photo or screenshot containing clear text in step 1.",
      "Press Read text offline and wait a moment while the bundled Tesseract WASM engine runs locally.",
      "Copy the extracted text or save it as a .txt file.",
    ],
    tips: [
      "Runs best on clear, upright text with good contrast — run Document scan cleanup first if your photo is dark or dim.",
      "Adding extra language packs requires zero internet use at runtime (see docs/ARCHITECTURE.md).",
    ],
    goodToKnow:
      "Both the OCR WebAssembly engine and English language model are bundled inside Benchshelf with zero network downloads.",
  },
  component: OcrImageToTextView,
};

export default tool;
