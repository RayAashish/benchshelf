import { useEffect, useState } from "react";
import { inspectPdfDeep, type PdfInspectionResult } from "../engines/pdfAdvancedEngine";
import { useFileTransfer } from "../runtime/fileContext";
import { readToolboxFileBytes, saveOutputFile, type ToolboxFile } from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface PdfInspectViewProps {
  title: string;
  description: string;
  buttonLabel?: string;
  renderReport: (info: PdfInspectionResult) => {
    headline: string;
    detail: string;
    rows: Array<{ label: string; value: string }>;
    jsonSummary: unknown;
  };
}

export function PdfInspectView({
  title,
  description,
  buttonLabel = "Inspect PDF",
  renderReport,
}: PdfInspectViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    headline: string;
    detail: string;
    rows: Array<{ label: string; value: string }>;
    jsonText: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setReport(null);
    setError(null);
  }, [file]);

  const handleInspect = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const info = await inspectPdfDeep(bytes);
      const parsed = renderReport(info);
      setReport({
        headline: parsed.headline,
        detail: parsed.detail,
        rows: parsed.rows,
        jsonText: JSON.stringify(parsed.jsonSummary, null, 2),
      });
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : "Could not inspect that PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF here"
              subtitle="Analyzed locally without uploads"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleInspect()} loading={loading} disabled={!file}>
          {buttonLabel}
        </PrimaryButton>

        {report && (
          <div className="space-y-4">
            <ResultBar
              headline={report.headline}
              detail={report.detail}
              actionLabel="Copy JSON"
              onAction={() => void navigator.clipboard?.writeText(report.jsonText)}
              secondaryActionLabel="Save report"
              onSecondaryAction={() =>
                void saveOutputFile(report.jsonText, "pdf-report.json", "application/json")
              }
            />
            <dl className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {report.rows.map((row) => (
                <div key={row.label} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <dt className="font-medium text-[var(--muted)]">{row.label}</dt>
                  <dd className="max-w-[65%] break-words text-right font-mono text-xs text-[var(--text)]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
