import { useEffect, useState } from "react";
import { processImageWithFilter, type PixelFilterSpec } from "../engines/imageEffectsEngine";
import { FORMAT_TO_MIME, type ImageFormat } from "../engines/imageEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { BeforeAfterPreview } from "./BeforeAfterPreview";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { MoreOptions } from "./MoreOptions";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export interface FilterControlDef {
  id: string;
  label: string;
  type: "range" | "color" | "select";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  defaultValue: number | string;
  options?: Array<{ value: string; label: string }>;
}

interface ImageFilterViewProps {
  title: string;
  description: string;
  accepts?: string[];
  stepLabel?: string;
  buttonLabel: string;
  outputSuffix: string;
  controls?: FilterControlDef[];
  buildSpec: (values: Record<string, number | string>) => PixelFilterSpec;
  forcePng?: boolean;
  defaultOutputFormat?: "png" | "jpg" | "webp";
}

export function ImageFilterView({
  title,
  description,
  accepts = [".jpg", ".jpeg", ".png", ".webp"],
  stepLabel = "ADJUST",
  buttonLabel,
  outputSuffix,
  controls = [],
  buildSpec,
  forcePng = false,
  defaultOutputFormat,
}: ImageFilterViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [values, setValues] = useState<Record<string, number | string>>(() =>
    Object.fromEntries(controls.map((c) => [c.id, c.defaultValue]))
  );
  const [outFmt, setOutFmt] = useState<"auto" | "png" | "jpg" | "webp">(
    forcePng ? "png" : (defaultOutputFormat ?? "auto")
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
    format: ImageFormat;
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
  }, [file, values, outFmt]);

  const handleRun = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const spec = buildSpec(values);
      const target = forcePng ? "png" : outFmt === "auto" ? undefined : outFmt;
      const out = await processImageWithFilter(inputBytes, file.name, spec, target);
      setResult({
        beforeBytes: inputBytes,
        beforeMime: file.type || "image/png",
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, outputSuffix),
        width: out.width,
        height: out.height,
        format: out.format,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not process that image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={accepts}
              title="Drop a photo here"
              subtitle="Supports JPG, PNG, and WebP"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={accepts} onReplace={setFile} />
          )}
        </div>

        {controls.length > 0 && (
          <div className="space-y-4">
            <StepLabel step={2} label={stepLabel} />
            {controls.map((ctrl) => {
              const val = values[ctrl.id] ?? ctrl.defaultValue;
              if (ctrl.type === "select" && ctrl.options) {
                return (
                  <div key={ctrl.id}>
                    <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">
                      {ctrl.label}
                    </div>
                    <SegmentedChoice<string>
                      ariaLabel={ctrl.label}
                      value={String(val)}
                      onChange={(next) => setValues((prev) => ({ ...prev, [ctrl.id]: next }))}
                      options={ctrl.options}
                    />
                  </div>
                );
              }
              if (ctrl.type === "color") {
                return (
                  <div
                    key={ctrl.id}
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2"
                  >
                    <label
                      htmlFor={`flt-${ctrl.id}`}
                      className="text-sm font-medium text-[var(--text)]"
                    >
                      {ctrl.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[var(--muted)]">{String(val)}</span>
                      <input
                        id={`flt-${ctrl.id}`}
                        type="color"
                        value={String(val)}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [ctrl.id]: e.target.value }))
                        }
                        className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--input-border)]"
                      />
                    </div>
                  </div>
                );
              }
              return (
                <div key={ctrl.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`flt-${ctrl.id}`} className="font-medium text-[var(--text)]">
                      {ctrl.label}
                    </label>
                    <span className="font-mono text-[var(--muted)]">
                      {val}
                      {ctrl.unit ?? ""}
                    </span>
                  </div>
                  <input
                    id={`flt-${ctrl.id}`}
                    type="range"
                    min={ctrl.min ?? 0}
                    max={ctrl.max ?? 100}
                    step={ctrl.step ?? 1}
                    value={Number(val)}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [ctrl.id]: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              );
            })}
          </div>
        )}

        {!forcePng && (
          <MoreOptions>
            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Output format</div>
              <SegmentedChoice<"auto" | "png" | "jpg" | "webp">
                ariaLabel="Output format"
                value={outFmt}
                onChange={setOutFmt}
                options={[
                  { value: "auto", label: "Match input" },
                  { value: "png", label: "PNG" },
                  { value: "jpg", label: "JPG" },
                  { value: "webp", label: "WebP" },
                ]}
              />
            </div>
          </MoreOptions>
        )}

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          {buttonLabel}
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. ${result.width} × ${result.height} px`}
              detail={`${formatBytes(result.bytes.byteLength)} (${result.format.toUpperCase()})`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={result.beforeMime}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
