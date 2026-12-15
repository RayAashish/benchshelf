import { useEffect, useState } from "react";
import { extractPdfText } from "../../../core/engines/pdfEngine";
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
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function PdfToTextView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{
    text: string;
    pageCount: number;
    filename: string;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setCopied(false);
    setError(null);
  }, [file]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const extracted = await extractPdfText(bytes);
      setResult({
        text: extracted.fullText,
        pageCount: extracted.pageCount,
        filename: replaceExtension(file.name, "txt"),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not read text from that PDF.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.text);
    setCopied(true);
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a PDF here"
              subtitle="Pull readable text out of any PDF document"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Extract text
        </PrimaryButton>

        {result && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Read ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`}
              detail={`${result.text.length.toLocaleString()} characters`}
              actionLabel="Save .txt"
              onAction={() => void saveOutputFile(result.text, result.filename, "text/plain")}
              secondaryActionLabel={copied ? "Copied" : "Copy"}
              onSecondaryAction={() => void handleCopy()}
            />
            <textarea
              readOnly
              aria-label="Extracted PDF text"
              rows={8}
              value={result.text || "(No selectable text found on these pages.)"}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-to-text",
  name: "PDF to Text",
  category: "pdf",
  description: "Pull plain text out of a PDF so you can copy or edit it.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "text", "extract", "copy", "txt", "read"],
  guide: {
    whatItDoes: "Extracts selectable text cleanly from digital PDF pages into plain text.",
    steps: [
      "Drop a PDF in step 1.",
      "Press Extract text.",
      "Copy the extracted text or save it as a .txt file.",
    ],
    tips: [
      "If your PDF is a scanned photo with zero selectable text, render pages to images and use Image to text (OCR).",
    ],
    goodToKnow: "Runs locally via the bundled pdf.js engine.",
  },

  component: PdfToTextView,
};

export default tool;
