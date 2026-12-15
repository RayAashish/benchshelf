import { useEffect, useState } from "react";
import { processMediaFile } from "../../../core/engines/mediaEngine";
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
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function VideoTrimView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [startTime, setStartTime] = useState("0:00");
  const [endTime, setEndTime] = useState("0:10");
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
  }, [file, startTime, endTime]);

  const handleTrim = async () => {
    if (!file) {
      setError("Please choose a video file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const out = await processMediaFile({
        file,
        operation: "trim",
        startTime,
        endTime,
        suggestedName: replaceExtension(file.name, "mp4", "-trimmed"),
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
      setError(err instanceof Error ? err.message : "Could not trim that video.");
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
              subtitle="Cut out the start and end points you want to keep"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="START AND END TIME" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="trim-start"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Start (e.g. 0:05)
              </label>
              <input
                id="trim-start"
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="trim-end"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                End (e.g. 0:30)
              </label>
              <input
                id="trim-end"
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleTrim()} loading={loading} disabled={!file}>
          Trim video
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Clipped ${startTime} to ${endTime}`}
            detail={
              result.outputPath
                ? `Saved to ${result.filename} (${formatBytes(result.outputSize)})`
                : formatBytes(result.outputSize)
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
  id: "video-trim",
  name: "Trim video",
  category: "media",
  description: "Cut a video down to just the section between two times.",
  status: "ready",
  accepts: [".mp4", ".mov", ".mkv", ".webm"],
  keywords: ["video", "trim", "cut", "clip", "start", "end", "ffmpeg"],
  guide: {
    whatItDoes: "Cuts a shorter clip from a video using exact start and end times.",
    steps: [
      "Drop your video file in step 1.",
      "Enter start and end timestamps (in seconds or MM:SS).",
      "Press Trim video and save your shorter clip.",
    ],
    tips: ["Great for cutting out mistakes at the beginning or end of screen recordings."],
    goodToKnow: "Original video file is never modified.",
  },

  component: VideoTrimView,
};

export default tool;
