import { useEffect, useState } from "react";
import { convertTextToPdf } from "../../../core/engines/documentToPdfEngine";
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
  "Benchshelf Meeting Notes\n\nAll files remain on your computer.\n\n1. Review project deliverables.\n2. Confirm Friday release checklist.\n3. Share signed PDF report offline.";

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
      const out = await convertTextToPdf(text, { pageSize });
      setResult({
        ...out,
        filename: file ? replaceExtension(file.name, "pdf") : "text-to-pdf.pdf",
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
              accept={[".txt", ".log", ".csv"]}
              title="Drop a file here or type below"
              subtitle="Converts locally with zero uploads"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".txt", ".log", ".csv"]} onReplace={setFile} />
          )}
          <textarea
            aria-label="Document source text"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"Paste plain text or drop a .txt file..."}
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
  id: "text-to-pdf",
  name: "Text To PDF",
  category: "pdf",
  description:
    "Text To PDF formats plain text or `.txt` files into clean paginated PDF pages.\nInputs: Plain text or .txt file.\nOutputs: Clean paginated PDF document.",
  status: "ready",
  accepts: [".txt", ".log", ".csv"],
  keywords: ["text to pdf", "txt to pdf", "plain text pdf"],
  guide: {
    whatItDoes:
      "Wraps plain paragraphs cleanly to A4 or US Letter PDF margins with crisp sans-serif typography.",
    steps: [
      "Paste plain text or drop a `.txt` file (or click Try an example).",
      "Pick A4 or US Letter page size.",
      "Click Create PDF and save.",
    ],
    tips: ["Cleanly converts logs, README files, or draft notes into printable handouts."],
    goodToKnow: "Standard Helvetica PDF metrics safely normalize smart quotes and dashes offline.",
  },
  component: View,
};

export default tool;
