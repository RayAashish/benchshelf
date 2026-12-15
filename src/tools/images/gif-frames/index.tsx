import { useEffect, useState } from "react";
import {
  extractGifFrames,
  packageGifFramesZip,
  type GifFrameItem,
} from "../../../core/engines/gifEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    frames: GifFrameItem[];
    zipBytes: Uint8Array;
    stem: string;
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
  }, [file]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please choose an animated GIF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const frames = await extractGifFrames(raw);
      const stem = file.name.replace(/\.[^.]+$/, "") || "gif";
      const zipBytes = await packageGifFramesZip(frames, stem);
      setResult({ frames, zipBytes, stem });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unpack GIF frames.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR ANIMATED GIF" />
          {!file ? (
            <DropZone
              compact
              accept={[".gif"]}
              title="Drop a GIF file here"
              subtitle="Splits animated frames into crisp PNGs"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".gif"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Extract all frames
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Extracted ${result.frames.length} ${result.frames.length === 1 ? "frame" : "frames"}`}
            detail={`${result.frames[0]?.width ?? 0} × ${result.frames[0]?.height ?? 0} · ${formatBytes(result.zipBytes.byteLength)} ZIP`}
            actionLabel="Save ZIP"
            onAction={() =>
              void saveOutputFile(result.zipBytes, `${result.stem}-frames.zip`, "application/zip")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "gif-frames",
  name: "GIF Frames",
  category: "images",
  description: "Split an animated GIF into individual numbered PNG frames packed in a ZIP.",
  status: "ready",
  accepts: [".gif"],
  keywords: ["gif frames", "split gif", "extract gif frames", "gif to png frames"],
  guide: {
    whatItDoes:
      "Unpacks each animation frame of a GIF into crisp PNG images downloaded together as a ZIP archive.",
    steps: [
      "Drop a `.gif` file.",
      "Click Extract all frames.",
      "Click Save ZIP to save numbered frame files.",
    ],
    tips: [
      "Use Rust-powered desktop Benchshelf to extract every animated frame cleanly without timing drops.",
    ],
    goodToKnow:
      "Web browser previews decode only frame 1; the macOS desktop app decodes the entire animated frame sequence.",
  },
  component: View,
};

export default tool;
