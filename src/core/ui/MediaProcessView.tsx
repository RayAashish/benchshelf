import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  cancelMediaJob,
  processMediaFile,
  type MediaOperation,
  type MediaProcessResult,
  type MediaProgressUpdate,
} from "../engines/mediaEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  formatSavingsSummary,
  getExtension,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { MoreOptions } from "./MoreOptions";
import { MultiFileList } from "./MultiFileList";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice, type SegmentedOption } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export interface MediaPresetOption<T extends string> extends SegmentedOption<T> {
  hint?: string;
}

export interface MediaProcessViewProps {
  toolId: string;
  title: string;
  description: string;
  accept: string[];
  operation: MediaOperation;
  actionLabel: string;
  step2Label?: string;
  multiple?: boolean;
  presets?: MediaPresetOption<string>[];
  defaultPreset?: string;
  outputExtension?: string | ((preset: string, file: ToolboxFile) => string);
  outputSuffix?: string;
  showTimeWindow?: boolean;
  showSingleTimestamp?: boolean;
  defaultStartTime?: string;
  defaultEndTime?: string;
  showDimensions?: boolean;
  defaultWidth?: number;
  defaultHeight?: number;
  showCropOffsets?: boolean;
  showFactorInput?: {
    label: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    unit?: string;
  };
  showSemitoneInput?: boolean;
  showFadeInputs?: boolean;
  showGifControls?: boolean;
  showGridControls?: boolean;
  showPreservePitchToggle?: boolean;
  buildRequestOverrides?: (
    preset: string,
    file: ToolboxFile,
    state: {
      startTime: string;
      endTime: string;
      width: number;
      height: number;
      x: number;
      y: number;
      factor: number;
      semitones: number;
      fadeIn: number;
      fadeOut: number;
      fps: number;
      maxFrames: number;
      columns: number;
      rows: number;
      preservePitch: boolean;
    }
  ) => Partial<Parameters<typeof processMediaFile>[0]>;
}

/**
 * Shared step-based workflow view for offline ffmpeg video and audio tools.
 * Supports single or multiple files, preset controls, live progress + cancellation,
 * non-overwriting Save / Show in Finder, and inline result previews.
 */
export function MediaProcessView({
  toolId,
  title,
  description,
  accept,
  operation,
  actionLabel,
  step2Label = "OPTIONS",
  multiple = false,
  presets,
  defaultPreset,
  outputExtension,
  outputSuffix = "-edited",
  showTimeWindow = false,
  showSingleTimestamp = false,
  defaultStartTime = "00:00",
  defaultEndTime = "00:05",
  showDimensions = false,
  defaultWidth = 1280,
  defaultHeight = 720,
  showCropOffsets = false,
  showFactorInput,
  showSemitoneInput = false,
  showFadeInputs = false,
  showGifControls = false,
  showGridControls = false,
  showPreservePitchToggle = false,
  buildRequestOverrides,
}: MediaProcessViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>([]);
  const [preset, setPreset] = useState<string>(defaultPreset ?? presets?.[0]?.value ?? "default");
  const [startTime, setStartTime] = useState(defaultStartTime);
  const [endTime, setEndTime] = useState(defaultEndTime);
  const [width, setWidth] = useState(defaultWidth);
  const [height, setHeight] = useState(defaultHeight);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [factor, setFactor] = useState(showFactorInput?.defaultValue ?? 1.25);
  const [semitones, setSemitones] = useState(2);
  const [fadeIn, setFadeIn] = useState(1.0);
  const [fadeOut, setFadeOut] = useState(1.5);
  const [fps, setFps] = useState(12);
  const [maxFrames, setMaxFrames] = useState(12);
  const [columns, setColumns] = useState(3);
  const [rows, setRows] = useState(3);
  const [preservePitch, setPreservePitch] = useState(false);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<MediaProgressUpdate | null>(null);
  const activeJobRef = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MediaProcessResult | null>(null);

  const startId = useId();
  const endId = useId();
  const widthId = useId();
  const heightId = useId();
  const xId = useId();
  const yId = useId();
  const factorId = useId();
  const semiId = useId();
  const fadeInId = useId();
  const fadeOutId = useId();
  const fpsId = useId();
  const maxFramesId = useId();
  const colsId = useId();
  const rowsId = useId();

  useEffect(() => {
    if (!pendingFile) return;
    const ext = getExtension(pendingFile.name);
    if (accept.includes(ext) || accept.includes("*")) {
      const next = consumePendingFile();
      if (next) {
        setFiles(multiple ? [next] : [next]);
        setResult(null);
        setError(null);
      }
    }
  }, [pendingFile, accept, consumePendingFile, multiple]);

  const previewUrl = useMemo(() => {
    if (!result?.bytes) return null;
    const ext = getExtension(result.suggestedName);
    if (ext === ".png" || ext === ".jpg" || ext === ".jpeg" || ext === ".gif") {
      const copy = new Uint8Array(result.bytes);
      const mime = ext === ".gif" ? "image/gif" : ext === ".png" ? "image/png" : "image/jpeg";
      return URL.createObjectURL(new Blob([copy.buffer], { type: mime }));
    }
    return null;
  }, [result]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const primaryFile = files[0] ?? null;

  const handleFilesPicked = (picked: ToolboxFile[]) => {
    if (picked.length === 0) return;
    setFiles(multiple ? [...files, ...picked] : [picked[0]]);
    setResult(null);
    setError(null);
  };

  const handleRun = async () => {
    if (!primaryFile) return;
    if (multiple && files.length < 2) {
      setError("Please add at least two files before running.");
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    const jobId = `${toolId}-${Date.now()}`;
    activeJobRef.current = jobId;
    setProgress({ jobId, percent: 0, etaSeconds: null });

    try {
      const rawExt =
        typeof outputExtension === "function"
          ? outputExtension(preset, primaryFile)
          : outputExtension || getExtension(primaryFile.name).replace(/^\./, "") || "mp4";

      const overrides = buildRequestOverrides
        ? buildRequestOverrides(preset, primaryFile, {
            startTime,
            endTime,
            width,
            height,
            x,
            y,
            factor,
            semitones,
            fadeIn,
            fadeOut,
            fps,
            maxFrames,
            columns,
            rows,
            preservePitch,
          })
        : {};

      const processed = await processMediaFile({
        file: primaryFile,
        extraFiles: multiple ? files.slice(1) : undefined,
        operation,
        preset:
          preset === "smallest" || preset === "balanced" || preset === "best" ? preset : undefined,
        startTime,
        endTime,
        width,
        height,
        x,
        y,
        factor,
        semitones,
        fadeIn,
        fadeOut,
        fps,
        maxFrames,
        columns,
        rows,
        preservePitch,
        suggestedName: replaceExtension(primaryFile.name, rawExt, outputSuffix),
        jobId,
        onProgress: (upd) => setProgress(upd),
        ...overrides,
      });

      setResult(processed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process that media file.");
    } finally {
      activeJobRef.current = null;
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    const id = activeJobRef.current;
    if (id) {
      await cancelMediaJob(id);
    }
  };

  const handleSave = async () => {
    if (!result?.bytes) return;
    await saveOutputFile(result.bytes, result.suggestedName);
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.outputSize) : null;

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label={multiple ? "YOUR FILES" : "YOUR FILE"} />
          {files.length === 0 ? (
            <DropZone
              accept={accept}
              multiple={multiple}
              title={multiple ? "Drop audio files here" : "Drop a video or audio file here"}
              subtitle="Runs offline using your bundled media tools"
              onFilesSelected={handleFilesPicked}
            />
          ) : multiple ? (
            <MultiFileList
              files={files}
              onChange={(next) => {
                setFiles(next);
                setResult(null);
              }}
              accept={accept}
              addLabel="Add another audio file"
              allowReorder
            />
          ) : (
            <FileCard
              file={primaryFile}
              accept={accept}
              onReplace={(next) => {
                setFiles([next]);
                setResult(null);
                setError(null);
              }}
            />
          )}
        </div>

        {(presets ||
          showTimeWindow ||
          showSingleTimestamp ||
          showDimensions ||
          showFactorInput ||
          showSemitoneInput ||
          showFadeInputs ||
          showGifControls ||
          showGridControls) && (
          <div className="space-y-4">
            <StepLabel step={2} label={step2Label} />
            {presets && presets.length > 0 && (
              <SegmentedChoice
                ariaLabel={step2Label}
                options={presets}
                value={preset}
                onChange={(val) => {
                  setPreset(val);
                  setResult(null);
                }}
              />
            )}

            {showSingleTimestamp && (
              <div>
                <label htmlFor={startId} className="block text-xs font-medium text-[var(--muted)]">
                  Timestamp (mm:ss or s)
                </label>
                <input
                  id={startId}
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </div>
            )}

            {showTimeWindow && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={startId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Start time (mm:ss or s)
                  </label>
                  <input
                    id={startId}
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label htmlFor={endId} className="block text-xs font-medium text-[var(--muted)]">
                    End time (mm:ss or s)
                  </label>
                  <input
                    id={endId}
                    type="text"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
              </div>
            )}

            {showDimensions && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={widthId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Width (px)
                  </label>
                  <input
                    id={widthId}
                    type="number"
                    min={16}
                    max={7680}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value) || 16)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={heightId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Height (px)
                  </label>
                  <input
                    id={heightId}
                    type="number"
                    min={16}
                    max={4320}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value) || 16)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                {showCropOffsets && (
                  <>
                    <div>
                      <label
                        htmlFor={xId}
                        className="block text-xs font-medium text-[var(--muted)]"
                      >
                        Left offset X (px)
                      </label>
                      <input
                        id={xId}
                        type="number"
                        min={0}
                        value={x}
                        onChange={(e) => setX(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={yId}
                        className="block text-xs font-medium text-[var(--muted)]"
                      >
                        Top offset Y (px)
                      </label>
                      <input
                        id={yId}
                        type="number"
                        min={0}
                        value={y}
                        onChange={(e) => setY(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {showFactorInput && (
              <div>
                <label htmlFor={factorId} className="block text-xs font-medium text-[var(--muted)]">
                  {showFactorInput.label} ({factor}
                  {showFactorInput.unit ?? "x"})
                </label>
                <input
                  id={factorId}
                  type="range"
                  min={showFactorInput.min}
                  max={showFactorInput.max}
                  step={showFactorInput.step}
                  value={factor}
                  onChange={(e) => setFactor(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </div>
            )}

            {showSemitoneInput && (
              <div>
                <label htmlFor={semiId} className="block text-xs font-medium text-[var(--muted)]">
                  Pitch shift ({semitones > 0 ? `+${semitones}` : semitones} semitones)
                </label>
                <input
                  id={semiId}
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={semitones}
                  onChange={(e) => setSemitones(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </div>
            )}

            {showFadeInputs && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={fadeInId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Fade in (seconds)
                  </label>
                  <input
                    id={fadeInId}
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={fadeIn}
                    onChange={(e) => setFadeIn(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={fadeOutId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Fade out (seconds)
                  </label>
                  <input
                    id={fadeOutId}
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={fadeOut}
                    onChange={(e) => setFadeOut(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
              </div>
            )}

            {(showGifControls || showGridControls || showPreservePitchToggle) && (
              <MoreOptions>
                <div className="space-y-3">
                  {showGifControls && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={fpsId}
                          className="block text-xs font-medium text-[var(--muted)]"
                        >
                          Frame rate (FPS)
                        </label>
                        <input
                          id={fpsId}
                          type="number"
                          min={2}
                          max={30}
                          value={fps}
                          onChange={(e) => setFps(Number(e.target.value) || 12)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={maxFramesId}
                          className="block text-xs font-medium text-[var(--muted)]"
                        >
                          Max frames / width
                        </label>
                        <input
                          id={maxFramesId}
                          type="number"
                          min={1}
                          max={200}
                          value={maxFrames}
                          onChange={(e) => setMaxFrames(Number(e.target.value) || 12)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                        />
                      </div>
                    </div>
                  )}
                  {showGridControls && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={colsId}
                          className="block text-xs font-medium text-[var(--muted)]"
                        >
                          Columns
                        </label>
                        <input
                          id={colsId}
                          type="number"
                          min={2}
                          max={6}
                          value={columns}
                          onChange={(e) => setColumns(Number(e.target.value) || 3)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={rowsId}
                          className="block text-xs font-medium text-[var(--muted)]"
                        >
                          Rows
                        </label>
                        <input
                          id={rowsId}
                          type="number"
                          min={1}
                          max={6}
                          value={rows}
                          onChange={(e) => setRows(Number(e.target.value) || 3)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                        />
                      </div>
                    </div>
                  )}
                  {showPreservePitchToggle && (
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
                      <input
                        type="checkbox"
                        checked={preservePitch}
                        onChange={(e) => setPreservePitch(e.target.checked)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Keep original voice pitch</span>
                    </label>
                  )}
                </div>
              </MoreOptions>
            )}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="min-w-0 flex-1">
              <PrimaryButton
                disabled={!primaryFile}
                loading={busy}
                onClick={() => void handleRun()}
              >
                {actionLabel}
              </PrimaryButton>
            </div>
            {busy && (
              <button
                type="button"
                onClick={() => void handleCancel()}
                className="min-h-[48px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                Cancel
              </button>
            )}
          </div>

          {busy && progress && (
            <div className="space-y-1.5" aria-live="polite">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all"
                  style={{ width: `${Math.max(6, progress.percent)}%` }}
                />
              </div>
              <p className="text-xs text-[var(--muted)]">
                Processing locally on your computer
                {typeof progress.etaSeconds === "number" && progress.etaSeconds > 0
                  ? ` · about ${progress.etaSeconds}s left`
                  : ""}
              </p>
            </div>
          )}
        </div>

        {result && summary && (
          <div className="space-y-4">
            <ResultBar
              headline={
                result.frameCount
                  ? `Done. Extracted ${result.frameCount} frames (${formatBytes(result.outputSize)})`
                  : summary.headline
              }
              detail={result.outputPath ? `Saved to ${result.suggestedName}` : summary.detail}
              actionLabel={result.bytes ? "Save file" : undefined}
              onAction={result.bytes ? () => void handleSave() : undefined}
              savedPath={result.outputPath ?? undefined}
            />
            {previewUrl && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <img
                  src={previewUrl}
                  alt={`Preview of ${result.suggestedName}`}
                  className="mx-auto max-h-64 rounded-xl object-contain"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
