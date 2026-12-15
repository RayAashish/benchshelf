import { useEffect, useState } from "react";
import { convertHtmlToPdf } from "../../../core/engines/documentToPdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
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
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

const EXAMPLE_INPUT =
  "<h1>Offline Project Brief</h1>\n<p>This document was converted cleanly on your computer with zero external network calls.</p>\n<h2>Action Items</h2>\n<ul><li>Verify privacy report</li><li>Publish macOS build</li></ul>";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [text, setText] = useState("");
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    pageCount: number;
    filename: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) return;
    let active = true;
    void (async () => {
      try {
        const raw = await readToolboxFileBytes(file);
        if (active) setText(new TextDecoder("utf-8").decode(raw));
      } catch {
        // validation on run
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [text, pageSize]);

  const handleConvert = async () => {
    if (!text.trim()) {
      setError("Please paste text or drop a file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const out = await convertHtmlToPdf(text, { pageSize });
      setResult({
        ...out,
        filename: file ? replaceExtension(file.name, "pdf") : "html-to-pdf.pdf",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <StepLabel step={1} label="YOUR CONTENT" />
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setText(EXAMPLE_INPUT);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)]"
            >
              Try an example
            </button>
          </div>
          {!file ? (
            <DropZone
              compact
              accept={[".html", ".htm"]}
              title="Drop a file here or type below"
              subtitle="Converts locally with zero uploads"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".html", ".htm"]} onReplace={setFile} />
          )}
          <textarea
            aria-label="Document source text"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"<h1>Title</h1>\n<p>Paste HTML or drop an .html file...</p>"}
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
          />
        </div>

        <div>
          <StepLabel step={2} label="PAGE SIZE" />
          <SegmentedChoice<"a4" | "letter">
            ariaLabel="Page paper size"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: "a4", label: "A4 (international)" },
              { value: "letter", label: "US Letter" },
            ]}
          />
        </div>

        <PrimaryButton
          onClick={() => void handleConvert()}
          loading={loading}
          disabled={!text.trim()}
        >
          Create PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Created ${result.pageCount}-page PDF`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "html-to-pdf",
  name: "HTML To PDF",
  category: "pdf",
  description:
    "HTML To PDF extracts structured headings, paragraphs, and lists from HTML into PDF.\nInputs: HTML markup or .html file.\nOutputs: Multi-page PDF document.",
  status: "ready",
  accepts: [".html", ".htm"],
  keywords: ["html to pdf", "webpage html pdf", "convert htm pdf"],
  guide: {
    whatItDoes:
      "Strips <script>/<style> noise safely and lays out HTML headings, lists, blockquotes, and preformatted blocks onto clean A4/Letter PDF pages.",
    steps: [
      "Drop an .html file or paste HTML markup (or click Try an example).",
      "Pick A4 or Letter size.",
      "Click Create PDF and save.",
    ],
    tips: ["Ideal for converting saved offline documentation HTML files into readable PDFs."],
    goodToKnow:
      "Because remote network requests are strictly forbidden, external CSS stylesheets or remote images are intentionally skipped.",
  },
  component: View,
};

export default tool;
