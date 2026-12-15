import { useEffect, useState } from "react";
import { inspectPdfDeep } from "../engines/pdfAdvancedEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface PdfTransformViewProps {
  title: string;
  description: string;
  step2Label?: string;
  buttonLabel: string;
  outputSuffix: string;
  outputMime?: string;
  outputExt?: string;
  errorHint?: string;
  controls?: React.ReactNode;
  transform: (
    bytes: Uint8Array,
    file: ToolboxFile
  ) => Promise<{
    bytes: Uint8Array;
    headline: string;
    detail?: string;
    filename?: string;
  }>;
}

export function PdfTransformView({
  title,
  description,
  step2Label = "OPTIONS",
  buttonLabel,
  outputSuffix,
  outputMime = "application/pdf",
  outputExt = "pdf",
  errorHint,
  controls,
  transform,
}: PdfTransformViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    filename: string;
    headline: string;
    detail: string;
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
    setPageCount(null);
    if (!file) return;
    let active = true;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const info = await inspectPdfDeep(bytes);
        if (active) setPageCount(info.pageCount);
      } catch {
        // Validation happens explicitly on run
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  const handleRun = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await transform(inputBytes, file);
      setResult({
        bytes: out.bytes,
        filename: out.filename ?? replaceExtension(file.name, outputExt, outputSuffix),
        headline: out.headline,
        detail: out.detail ?? `File size: ${formatBytes(out.bytes.byteLength)}`,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not process that PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={title} description={description} error={error} errorHint={errorHint}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="YOUR PDF"
            rightSlot={
              pageCount !== null ? (
                <span className="text-xs font-medium text-[var(--muted)]">
                  {pageCount} {pageCount === 1 ? "page" : "pages"}
                </span>
              ) : undefined
            }
          />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF here"
              subtitle="Processed 100% locally"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        {controls && (
          <div>
            <StepLabel step={2} label={step2Label} />
            {controls}
          </div>
        )}

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          {buttonLabel}
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={result.headline}
            detail={result.detail}
            actionLabel="Save"
            onAction={() => void saveOutputFile(result.bytes, result.filename, outputMime)}
          />
        )}
      </div>
    </ToolLayout>
  );
}
