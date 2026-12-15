import { useEffect, useState } from "react";
import { processMediaFile, type AudioFormat } from "../../../core/engines/mediaEngine";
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

function ExtractAudioView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [format, setFormat] = useState<AudioFormat>("mp3");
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

  const handleExtract = async () => {
    if (!file) {
      setError("Please choose a video or audio file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const out = await processMediaFile({
        file,
        operation: "extract-audio",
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
      setError(err instanceof Error ? err.message : "Could not extract audio from that file.");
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
              subtitle="Save the audio track as MP3, M4A, WAV, or FLAC"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="AUDIO FORMAT" />
          <SegmentedChoice<AudioFormat>
            ariaLabel="Audio output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "mp3", label: "MP3" },
              { value: "m4a", label: "M4A" },
              { value: "wav", label: "WAV" },
              { value: "flac", label: "FLAC" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Extract audio
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Audio saved as ${format.toUpperCase()}`}
            detail={
              result.outputPath
                ? `Saved to ${result.filename} (${formatBytes(result.outputSize)})`
                : formatBytes(result.outputSize)
            }
            actionLabel={result.bytes ? "Save" : undefined}
            onAction={
              result.bytes
                ? () => void saveOutputFile(result.bytes!, result.filename, `audio/${format}`)
                : undefined
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "extract-audio",
  name: "Extract audio",
  category: "media",
  description: "Save the sound track from a video file as MP3, M4A, WAV, or FLAC.",
  status: "ready",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".mp3", ".wav"],
  keywords: ["audio", "extract", "mp3", "m4a", "wav", "flac", "sound", "video"],
  guide: {
    whatItDoes:
      "Extracts the audio track out of an MP4, MOV, or MKV video locally as MP3, WAV, or M4A.",
    steps: [
      "Drop a video file in step 1.",
      "Choose MP3, WAV, or M4A format in step 2.",
      "Press Extract audio and save your sound file.",
    ],
    tips: ["MP3 is lightweight and plays everywhere; WAV keeps uncompressed audio."],
    goodToKnow: "Powered by the bundled static ffmpeg sidecar built inside Benchshelf.",
  },

  component: ExtractAudioView,
};

export default tool;
