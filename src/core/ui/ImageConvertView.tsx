import { useEffect, useState } from "react";
import { FORMAT_TO_MIME, processImage, type ImageFormat } from "../engines/imageEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatSavingsSummary,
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
import { SegmentedChoice, type SegmentedOption } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface ImageConvertViewProps {
  title: string;
  description: string;
  accept: string[];
  fixedTargetFormat?: ImageFormat;
  defaultTargetFormat?: ImageFormat;
  allowBackgroundChoice?: boolean;
  actionLabel?: string;
}

const FORMAT_OPTIONS: SegmentedOption<ImageFormat>[] = [
  { value: "jpg", label: "JPG", hint: "Smaller photos" },
  { value: "png", label: "PNG", hint: "Crisp graphics" },
  { value: "webp", label: "WebP", hint: "Modern web" },
];

const QUALITY_PRESETS: SegmentedOption<"smallest" | "balanced" | "best">[] = [
  { value: "smallest", label: "Smallest", hint: "Smaller file" },
  { value: "balanced", label: "Balanced", hint: "Good mix" },
  { value: "best", label: "Best quality", hint: "Sharpest" },
];

const QUALITY_MAP = {
  smallest: 60,
  balanced: 82,
  best: 95,
} as const;

export function ImageConvertView({
  title,
  description,
  accept,
  fixedTargetFormat,
  defaultTargetFormat = "jpg",
  allowBackgroundChoice = false,
  actionLabel = "Convert",
}: ImageConvertViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [targetFormat, setTargetFormat] = useState<ImageFormat>(
    fixedTargetFormat ?? defaultTargetFormat
  );
  const [qualityPreset, setQualityPreset] = useState<"smallest" | "balanced" | "best">("balanced");
  const [background, setBackground] = useState("#FFFFFF");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeWidth?: number;
    bytes: Uint8Array;
    filename: string;
    inputSize: number;
    width: number;
    height: number;
    mime: string;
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
  }, [file, targetFormat, qualityPreset, background]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const fmt = fixedTargetFormat ?? targetFormat;
      const processed = await processImage(inputBytes, file.name, {
        operation: "convert",
        format: fmt,
        quality: QUALITY_MAP[qualityPreset],
        background: fmt === "jpg" ? background : undefined,
      });
      const candidateName = replaceExtension(file.name, fmt);
      const safeName =
        candidateName === file.name
          ? replaceExtension(file.name, fmt, "-converted")
          : candidateName;
      setResult({
        beforeBytes: inputBytes,
        bytes: processed.bytes,
        filename: safeName,
        inputSize: inputBytes.byteLength,
        width: processed.width,
        height: processed.height,
        mime: FORMAT_TO_MIME[fmt],
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not convert that image.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={accept}
              title="Drop an image here"
              subtitle="Everything stays on your computer"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={accept} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label={fixedTargetFormat ? "QUALITY" : "CONVERT TO"} />
          {!fixedTargetFormat ? (
            <SegmentedChoice
              ariaLabel="Target image format"
              value={targetFormat}
              onChange={setTargetFormat}
              options={FORMAT_OPTIONS}
            />
          ) : (
            <SegmentedChoice
              ariaLabel="Image quality"
              value={qualityPreset}
              onChange={setQualityPreset}
              options={QUALITY_PRESETS}
            />
          )}
        </div>

        {(allowBackgroundChoice || !fixedTargetFormat) && (
          <MoreOptions>
            <div className="space-y-4">
              {!fixedTargetFormat && (
                <div>
                  <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                    Quality
                  </div>
                  <SegmentedChoice
                    ariaLabel="Compression quality"
                    value={qualityPreset}
                    onChange={setQualityPreset}
                    options={QUALITY_PRESETS}
                  />
                </div>
              )}
              {(allowBackgroundChoice || targetFormat === "jpg") && (
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="bg-fill-input" className="text-sm font-medium text-[var(--text)]">
                    Background behind transparent areas
                  </label>
                  <input
                    id="bg-fill-input"
                    type="color"
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--input-border)] bg-[var(--surface)] p-1"
                  />
                </div>
              )}
            </div>
          </MoreOptions>
        )}

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          {actionLabel}
        </PrimaryButton>

        {result && summary && (
          <div className="space-y-4">
            <ResultBar
              headline={summary.headline}
              detail={`${summary.detail} (${result.width} × ${result.height})`}
              actionLabel="Save"
              onAction={() => {
                const fmt = fixedTargetFormat ?? targetFormat;
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[fmt]);
              }}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/jpeg"}
              afterBytes={result.bytes}
              afterMime={result.mime}
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
