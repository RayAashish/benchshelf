import { useEffect, useState } from "react";
import { computeTextDiff, type DiffSummary } from "../../../core/engines/diffEngine";
import { extractPdfText } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  readToolboxFileBytes,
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
  const [leftFile, setLeftFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [rightFile, setRightFile] = useState<ToolboxFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    leftPages: number;
    rightPages: number;
    diff: DiffSummary;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setLeftFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setReport(null);
    setError(null);
  }, [leftFile, rightFile]);

  const handleCompare = async () => {
    if (!leftFile || !rightFile) {
      setError("Please select both Original and Revised PDF files first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [aBytes, bBytes] = await Promise.all([
        readToolboxFileBytes(leftFile),
        readToolboxFileBytes(rightFile),
      ]);
      const [aText, bText] = await Promise.all([extractPdfText(aBytes), extractPdfText(bBytes)]);
      const diff = computeTextDiff(aText.fullText, bText.fullText, "lines");
      setReport({ leftPages: aText.pageCount, rightPages: bText.pageCount, diff });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not compare those PDFs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <StepLabel step={1} label="ORIGINAL PDF" />
            {!leftFile ? (
              <DropZone
                compact
                accept={[".pdf"]}
                title="Drop original PDF"
                subtitle="Version A"
                onFilesSelected={(files) => files[0] && setLeftFile(files[0])}
              />
            ) : (
              <FileCard file={leftFile} accept={[".pdf"]} onReplace={setLeftFile} />
            )}
          </div>
          <div>
            <StepLabel step={2} label="REVISED PDF" />
            {!rightFile ? (
              <DropZone
                compact
                accept={[".pdf"]}
                title="Drop revised PDF"
                subtitle="Version B"
                onFilesSelected={(files) => files[0] && setRightFile(files[0])}
              />
            ) : (
              <FileCard file={rightFile} accept={[".pdf"]} onReplace={setRightFile} />
            )}
          </div>
        </div>

        <PrimaryButton
          onClick={() => void handleCompare()}
          loading={loading}
          disabled={!leftFile || !rightFile}
        >
          Compare PDF text
        </PrimaryButton>

        {report && (
          <div className="space-y-4">
            <ResultBar
              headline={
                report.diff.identical
                  ? "Text matches identically"
                  : `${report.diff.addedCount} additions · ${report.diff.removedCount} removals`
              }
              detail={`Original: ${report.leftPages} pages · Revised: ${report.rightPages} pages`}
              actionLabel="Save diff .txt"
              onAction={() => {
                const body = report.diff.segments
                  .map((s) =>
                    s.type === "added"
                      ? `+ ${s.value}`
                      : s.type === "removed"
                        ? `- ${s.value}`
                        : `  ${s.value}`
                  )
                  .join("");
                void saveOutputFile(new TextEncoder().encode(body), "pdf-diff.txt", "text/plain");
              }}
            />
            <div className="max-h-96 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed">
              {report.diff.segments.map((seg, idx) => (
                <div
                  key={idx}
                  className={
                    seg.type === "added"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : seg.type === "removed"
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "text-[var(--muted)]"
                  }
                >
                  {seg.type === "added" ? "+ " : seg.type === "removed" ? "- " : "  "}
                  {seg.value}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-compare",
  name: "PDF Compare",
  category: "pdf",
  description: "Spot every added or removed line of text between two drafts of a PDF locally.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf compare", "diff two pdfs", "compare contract revisions"],
  guide: {
    whatItDoes:
      "Extracts selectable text across both PDFs cleanly in memory and highlights exact added and deleted lines side-by-side.",
    steps: [
      "Drop your Original PDF and Revised PDF.",
      "Click Compare PDF text.",
      "Inspect highlighted additions/removals or download a plain-text diff log.",
    ],
    tips: ["Great for reviewing revised contracts, invoices, or policy updates cleanly offline."],
    goodToKnow:
      "Compares selectable text layers; scanned image-only PDFs require OCR before diffing.",
  },
  component: View,
};

export default tool;
