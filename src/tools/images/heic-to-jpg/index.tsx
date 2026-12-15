import { useEffect, useState } from "react";
import { convertHeicImage } from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { createZipArchive } from "../../../core/engines/zipEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatSavingsSummary,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  MoreOptions,
  MultiFileList,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

const QUALITY_MAP = {
  smallest: 65,
  balanced: 88,
  best: 96,
} as const;

function HeicToJpgView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [qualityPreset, setQualityPreset] = useState<"smallest" | "balanced" | "best">("balanced");
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    inputSize: number;
    filename: string;
    mime: string;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFiles((prev) => [...prev, next]);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files, qualityPreset, format]);

  const handleConvert = async () => {
    if (files.length === 0) {
      setError("Please add one or more HEIC / HEIF photos first.");
      return;
    }
    setLoading(true);
    setError(null);
    setProgress({ done: 0, total: files.length });

    try {
      const outputs: Array<{ name: string; bytes: Uint8Array }> = [];
      let totalIn = 0;

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const inputBytes = await readToolboxFileBytes(f);
        totalIn += inputBytes.byteLength;
        const converted = await convertHeicImage(inputBytes, f.name, {
          format,
          quality: QUALITY_MAP[qualityPreset],
        });
        outputs.push({
          name: replaceExtension(f.name, converted.format),
          bytes: converted.bytes,
        });
        setProgress({ done: i + 1, total: files.length });
      }

      if (outputs.length === 1) {
        setResult({
          bytes: outputs[0].bytes,
          inputSize: totalIn,
          filename: outputs[0].name,
          mime: FORMAT_TO_MIME[format],
          count: 1,
        });
      } else {
        const zipBytes = await createZipArchive(outputs, "balanced");
        setResult({
          bytes: zipBytes,
          inputSize: totalIn,
          filename: "converted-photos.zip",
          mime: "application/zip",
          count: outputs.length,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not convert that HEIC photo.");
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR HEIC PHOTOS" />
          {files.length === 0 ? (
            <DropZone
              compact
              multiple
              accept={tool.accepts}
              title="Drop iPhone HEIC / HEIF photos here"
              subtitle="Pick one or multiple photos at once"
              buttonLabel="Choose HEIC files"
              onFilesSelected={setFiles}
            />
          ) : (
            <MultiFileList
              files={files}
              onChange={setFiles}
              accept={tool.accepts}
              addLabel="Add another photo"
            />
          )}
        </div>

        <div>
          <StepLabel step={2} label="QUALITY" />
          <SegmentedChoice<"smallest" | "balanced" | "best">
            ariaLabel="Output quality"
            value={qualityPreset}
            onChange={setQualityPreset}
            options={[
              { value: "smallest", label: "Smallest" },
              { value: "balanced", label: "Balanced" },
              { value: "best", label: "Best quality" },
            ]}
          />
        </div>

        <MoreOptions>
          <SegmentedChoice<"jpg" | "png">
            ariaLabel="Output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpg", label: "JPG (Recommended)" },
              { value: "png", label: "PNG" },
            ]}
          />
        </MoreOptions>

        {progress && (
          <div className="text-xs text-[var(--muted)]">
            Converting {progress.done} of {progress.total}...
          </div>
        )}

        <PrimaryButton
          onClick={() => void handleConvert()}
          loading={loading}
          disabled={files.length === 0}
        >
          Convert {files.length > 1 ? `${files.length} photos` : "photo"}
        </PrimaryButton>

        {result && summary && (
          <ResultBar
            headline={
              result.count > 1
                ? `Done. Converted ${result.count} photos into ZIP`
                : summary.headline
            }
            detail={summary.detail}
            actionLabel="Save"
            onAction={() => void saveOutputFile(result.bytes, result.filename, result.mime)}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "heic-to-jpg",
  name: "HEIC to JPG",
  category: "images",
  description: "Convert iPhone HEIC or HEIF photos into standard JPG or PNG images on your Mac.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".heic", ".heif"],
  keywords: ["heic", "heif", "iphone", "apple", "jpg", "photo", "convert", "batch"],
  guide: {
    whatItDoes:
      "Converts Apple HEIC and HEIF photos into JPG or PNG files accepted by web forms and non-Apple devices.",
    steps: [
      "Drop one or multiple .heic or .heif photos in step 1.",
      "Choose your quality preset (Balanced is ideal for forms and email).",
      "Press Convert photo and save your new JPG (or ZIP if converting multiple).",
    ],
    tips: [
      "Many government and job portals reject .heic photos from iPhone — convert to JPG here without uploading them anywhere.",
    ],
    goodToKnow:
      "Uses macOS ImageIO directly in the desktop app, keeping conversions fast and 100% offline.",
  },
  component: HeicToJpgView,
};

export default tool;
