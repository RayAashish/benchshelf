import { useEffect, useState } from "react";
import { convertMarkdownToPdf } from "../../../core/engines/documentToPdfEngine";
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
  "# Benchshelf Offline Summary\n\nEverything converts locally on your machine.\n\n## Key Highlights\n\n- Zero uploads\n- Clean typography for headings and code blocks\n- Fast multi-page wrapping\n\n```\npnpm test:privacy\n```";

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
      const out = await convertMarkdownToPdf(text, { pageSize });
      setResult({
        ...out,
        filename: file ? replaceExtension(file.name, "pdf") : "markdown-to-pdf.pdf",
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
              accept={[".md", ".markdown", ".txt"]}
              title="Drop a file here or type below"
              subtitle="Converts locally with zero uploads"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".md", ".markdown", ".txt"]} onReplace={setFile} />
          )}
          <textarea
            aria-label="Document source text"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"# Document Title\n\nWrite Markdown or drop a .md file..."}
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
  id: "markdown-to-pdf",
  name: "Markdown To PDF",
  category: "pdf",
  description:
    "Markdown To PDF converts headings, bullet lists, quotes, and code blocks into formatted PDFs.\nInputs: Markdown text or .md file.\nOutputs: Formatted multi-page PDF.",
  status: "ready",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown to pdf", "md to pdf", "convert readme pdf"],
  guide: {
    whatItDoes:
      "Parses Markdown headings (#, ##), lists, blockquotes, horizontal rules, and fenced code blocks cleanly into a formatted PDF.",
    steps: [
      "Drop a .md file or type Markdown (or click Try an example).",
      "Choose A4 or US Letter.",
      "Click Create PDF and save.",
    ],
    tips: [
      "Monospace fences (triple backtick) automatically format in clean dark-tinted Courier blocks.",
    ],
    goodToKnow: "Complex HTML tables inside Markdown simplify to clean text lines.",
  },
  component: View,
};

export default tool;
