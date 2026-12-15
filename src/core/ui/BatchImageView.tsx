import { useEffect, useRef, useState } from "react";
import { createZipArchive } from "../engines/zipEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { MultiFileList } from "./MultiFileList";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface BatchOutputItem {
  name: string;
  bytes: Uint8Array;
  mime: string;
}

interface BatchImageViewProps {
  title: string;
  description: string;
  accepts?: string[];
  step2Label?: string;
  buttonLabel: string;
  zipName: string;
  controls?: React.ReactNode;
  processOne: (bytes: Uint8Array, filename: string) => Promise<BatchOutputItem>;
}

export function BatchImageView({
  title,
  description,
  accepts = [".jpg", ".jpeg", ".png", ".webp", ".bmp"],
  step2Label = "OPTIONS",
  buttonLabel,
  zipName,
  controls,
  processOne,
}: BatchImageViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) {
        setFiles((prev) => [...prev, next]);
      }
    }
  }, [pendingFile, consumePendingFile]);
  const [progress, setProgress] = useState<{ done: number; total: number; current: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    zipBytes: Uint8Array;
    processed: number;
    failed: string[];
    totalInputBytes: number;
  } | null>(null);
  const cancelRef = useRef(false);

  const handleRunBatch = async () => {
    if (files.length === 0) {
      setError("Please add at least one image first.");
      return;
    }
    cancelRef.current = false;
    setRunning(true);
    setError(null);
    setResult(null);

    const outputs: Array<{ name: string; bytes: Uint8Array }> = [];
    const failed: string[] = [];
    let totalIn = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        if (cancelRef.current) break;
        const item = files[i];
        setProgress({ done: i, total: files.length, current: item.name });
        try {
          const raw = await readToolboxFileBytes(item);
          totalIn += raw.byteLength;
          const out = await processOne(raw, item.name);
          outputs.push({ name: out.name, bytes: out.bytes });
        } catch {
          failed.push(item.name);
        }
      }

      if (outputs.length === 0) {
        setError(
          cancelRef.current
            ? "Batch stopped before any files completed."
            : "None of the selected files could be processed."
        );
        return;
      }

      const zipBytes = await createZipArchive(outputs, "balanced");
      setResult({
        zipBytes,
        processed: outputs.length,
        failed,
        totalInputBytes: totalIn,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch processing failed.");
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  return (
    <ToolLayout title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGES" />
          <DropZone
            compact
            multiple
            accept={accepts}
            title="Drop images here"
            subtitle="Select multiple photos at once"
            onFilesSelected={(picked) => {
              setFiles((prev) => [...prev, ...picked]);
              setResult(null);
            }}
          />
          <div className="mt-3">
            <MultiFileList
              files={files}
              onChange={(next) => {
                setFiles(next);
                setResult(null);
              }}
            />
          </div>
        </div>

        {controls && (
          <div>
            <StepLabel step={2} label={step2Label} />
            {controls}
          </div>
        )}

        {running && progress && (
          <div
            role="status"
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="truncate font-medium text-[var(--text)]">
                Processing {progress.current} ({progress.done + 1} / {progress.total})
              </span>
              <button
                type="button"
                onClick={() => {
                  cancelRef.current = true;
                }}
                className="min-h-[36px] cursor-pointer rounded-xl border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                Cancel
              </button>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${Math.round(((progress.done + 1) / progress.total) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <PrimaryButton
          onClick={() => void handleRunBatch()}
          loading={running}
          disabled={files.length === 0}
        >
          {buttonLabel} ({files.length})
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Processed ${result.processed} of ${files.length} image(s)`}
            detail={`Input ${formatBytes(result.totalInputBytes)} → ZIP ${formatBytes(result.zipBytes.byteLength)}${
              result.failed.length > 0 ? ` · ${result.failed.length} skipped` : ""
            }`}
            actionLabel="Save ZIP"
            onAction={() => void saveOutputFile(result.zipBytes, zipName, "application/zip")}
          />
        )}
      </div>
    </ToolLayout>
  );
}
