import { useEffect, useState } from "react";
import { convertAvifImage } from "../../../core/engines/imageEffectsEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  BeforeAfterPreview,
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
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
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

  const handleConvert = async () => {
    if (!file) {
      setError("Please choose an AVIF image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await convertAvifImage(inputBytes, file.name, "png");
      setResult({
        beforeBytes: inputBytes,
        bytes: out.bytes,
        filename: replaceExtension(file.name, "png"),
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not convert that AVIF image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR AVIF FILE" />
          {!file ? (
            <DropZone
              compact
              accept={[".avif"]}
              title="Drop an AVIF image here"
              subtitle="Converted locally on your computer"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".avif"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert to PNG
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Converted"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save"
              onAction={() => void saveOutputFile(result.bytes, result.filename, "image/png")}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime="image/avif"
              afterBytes={result.bytes}
              afterMime={"image/png"}
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "avif-to-png",
  name: "AVIF To PNG",
  category: "images",
  description: "Convert AVIF images into lossless PNG files while preserving transparency.",
  status: "ready",
  accepts: [".avif"],
  keywords: ["avif to png", "avif converter", "open avif", "avif lossless"],
  guide: {
    whatItDoes:
      "Converts AVIF files offline via the bundled ffmpeg engine or built-in browser decoder without any uploads.",
    steps: [
      "Choose or drop an `.avif` file.",
      "Click Convert to PNG.",
      "Inspect the result and save the PNG.",
    ],
    tips: ["Choose PNG when converting UI graphics or AVIF images that carry transparency."],
    goodToKnow: "Your original AVIF remains untouched.",
  },
  component: View,
};

export default tool;
