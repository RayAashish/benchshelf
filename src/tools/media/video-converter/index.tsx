import { useEffect, useState } from "react";
import { processMediaFile, type VideoFormat } from "../../../core/engines/mediaEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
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

function VideoConverterView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [format, setFormat] = useState<VideoFormat>("mp4");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes?: Uint8Array;
    outputPath?: string;
    filename: string;
    outputSize: number;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, format]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please choose a video file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const out = await processMediaFile({
        file,
        operation: "convert",
        format,
        suggestedName: replaceExtension(file.name, format),
      });
      setResult({
        bytes: out.bytes,
        outputPath: out.outputPath,
        filename: out.suggestedName,
        outputSize: out.outputSize,
      });
    } catch (err) {
      setResult(null);
      if (err instanceof Error && err.message === "Save cancelled.") return;
      setError(err instanceof Error ? err.message : "Could not convert that video.");
    } finally {
      setLoading(false);
    }
  };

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
              subtitle="Supports MP4, MOV, MKV, WebM, and AVI"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="CONVERT TO" />
          <SegmentedChoice<VideoFormat>
            ariaLabel="Target video format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "mp4", label: "MP4" },
              { value: "mov", label: "MOV" },
              { value: "webm", label: "WebM" },
              { value: "mkv", label: "MKV" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert video
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Converted to ${format.toUpperCase()}`}
            detail={
              result.outputPath
                ? `Saved to ${result.filename} (${formatBytes(result.outputSize)})`
                : formatBytes(result.outputSize)
            }
            actionLabel={result.bytes ? "Save" : undefined}
            onAction={
              result.bytes
                ? () => void saveOutputFile(result.bytes!, result.filename, `video/${format}`)
                : undefined
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "video-converter",
  name: "Convert video",
  category: "media",
  description: "Convert videos between MP4, MOV, WebM, and MKV locally.",
  status: "ready",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi"],
  keywords: ["video", "convert", "mp4", "mov", "webm", "mkv", "ffmpeg"],
  guide: {
    whatItDoes: "Converts videos locally between MP4, WebM, MOV, and MKV containers.",
    steps: [
      "Drop your video file in step 1.",
      "Choose the target container format in step 2.",
      "Press Convert video and save the new file.",
    ],
    tips: ["MP4 (H.264 + AAC) has the widest compatibility across phones, Macs, and web browsers."],
    goodToKnow: "Transcoding runs 100% locally via the bundled ffmpeg sidecar.",
  },

  component: VideoConverterView,
};

export default tool;
