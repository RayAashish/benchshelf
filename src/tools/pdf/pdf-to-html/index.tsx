import { useEffect, useState } from "react";
import { renderPdfToHtmlString } from "../../../core/engines/pdfAdvancedEngine";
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
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    html: string;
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
    setResult(null);
    setError(null);
  }, [file]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await renderPdfToHtmlString(raw);
      setResult({ ...out, filename: replaceExtension(file.name, "html") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export HTML from PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to export clean HTML"
              subtitle="Turns extracted text pages into semantic HTML sections"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert PDF to HTML
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Converted ${result.pageCount} pages to HTML`}
              detail={formatBytes(new TextEncoder().encode(result.html).byteLength)}
              actionLabel="Save HTML"
              onAction={() =>
                void saveOutputFile(
                  new TextEncoder().encode(result.html),
                  result.filename,
                  "text/html"
                )
              }
            />
            <pre className="max-h-64 overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
              {result.html}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-to-html",
  name: "PDF To HTML",
  category: "pdf",
  description: "Convert a PDF document's text into clean HTML sections offline.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf to html", "convert pdf webpage", "extract pdf html"],
  guide: {
    whatItDoes:
      "Extracts readable text per page offline and writes a valid standalone HTML5 document with escaped sections.",
    steps: [
      "Drop a text-based PDF document.",
      "Click Convert PDF to HTML.",
      "Preview the generated HTML markup and save.",
    ],
    tips: ["Great for turning archived PDF articles into responsive blog or web pages."],
    goodToKnow:
      "Extracts readable text into structured semantic sections; complex multi-column tables simplify cleanly.",
  },
  component: View,
};

export default tool;
