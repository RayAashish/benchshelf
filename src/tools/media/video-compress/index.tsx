import { useEffect, useState } from "react";
import { processMediaFile, type MediaCompressionPreset } from "../../../core/engines/mediaEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatSavingsSummary,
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

function VideoCompressView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<MediaCompressionPreset>("balanced");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes?: Uint8Array;
    outputPath?: string;
    filename: string;
    inputSize: number;
    outputSize: number;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, preset]);

  const handleCompress = async () => {
    if (!file) {
      setError("Please choose a video file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const out = await processMediaFile({
        file,
        operation: "compress",
        preset,
        suggestedName: replaceExtension(file.name, "mp4", "-compressed"),
      });
      setResult({
        bytes: out.bytes,
        outputPath: out.outputPath,
        filename: out.suggestedName,
        inputSize: out.inputSize,
        outputSize: out.outputSize,
      });
    } catch (err) {
      setResult(null);
      if (err instanceof Error && err.message === "Save cancelled.") return;
      setError(err instanceof Error ? err.message : "Could not compress that video.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.outputSize) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a video here"
              subtitle="Supports MP4, MOV, MKV, and WebM"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="HOW SMALL?" />
          <SegmentedChoice<MediaCompressionPreset>
            ariaLabel="Video compression quality"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "smallest", label: "Smallest" },
              { value: "balanced", label: "Balanced" },
              { value: "best", label: "Best quality" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleCompress()} loading={loading} disabled={!file}>
          Compress video
        </PrimaryButton>

        {result && summary && (
          <ResultBar
            headline={summary.headline}
            detail={
              result.outputPath ? `${summary.detail} · Saved to ${result.filename}` : summary.detail
            }
            actionLabel={result.bytes ? "Save" : undefined}
            onAction={
              result.bytes
                ? () => void saveOutputFile(result.bytes!, result.filename, "video/mp4")
                : undefined
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "video-compress",
  name: "Compress video",
  category: "media",
  description: "Shrink a large video file so it is easier to store or share.",
  status: "ready",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi"],
  keywords: ["video", "compress", "shrink", "mp4", "size", "ffmpeg"],
  guide: {
    whatItDoes:
      "Shrinks large video files locally so they are easy to store, email, or upload cleanly.",
    steps: [
      "Drop an MP4, MOV, MKV, or WebM video in step 1.",
      "Pick Smallest, Balanced, or Best quality in step 2.",
      "Press Compress video and save the new MP4.",
    ],
    tips: ["Balanced usually drops video sizes sharply while keeping sharp playback."],
    goodToKnow: "Long or 4K videos run locally in a background process using bundled ffmpeg.",
  },

  component: VideoCompressView,
};

export default tool;
