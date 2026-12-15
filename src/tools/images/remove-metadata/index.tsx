import { useEffect, useState } from "react";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { stripImageExif } from "../../../core/engines/securityEngine";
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
    bytes: Uint8Array;
    filename: string;
    mime: string;
    summary: string;
    savedBytes: number;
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

  const handleStrip = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await stripImageExif(raw, file.name);
      const ext = file.name.split(".").pop()?.toLowerCase();
      const targetExt = ext === "png" ? "png" : ext === "webp" ? "webp" : "jpg";
      setResult({
        bytes: out.bytes,
        filename: replaceExtension(file.name, targetExt, "-clean"),
        mime: FORMAT_TO_MIME[targetExt],
        summary: out.summary,
        savedBytes: raw.byteLength - out.bytes.byteLength,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clean image metadata.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              title="Drop a photo to scrub hidden data"
              subtitle="GPS, camera model, and XMP stripped offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleStrip()} loading={loading} disabled={!file}>
          Remove all metadata
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={result.summary}
            detail={`${formatBytes(result.bytes.byteLength)}${result.savedBytes > 0 ? ` (${formatBytes(result.savedBytes)} metadata trimmed)` : ""}`}
            actionLabel="Save clean copy"
            onAction={() => void saveOutputFile(result.bytes, result.filename, result.mime)}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "remove-metadata",
  name: "Remove Metadata",
  category: "images",
  description: "Scrub GPS location, camera model, timestamps, and EXIF/XMP chunks cleanly.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["remove metadata", "strip exif", "clean photo privacy", "remove gps"],
  guide: {
    whatItDoes:
      "Re-writes your photo cleanly without GPS coordinates, camera serial tags, software strings, or colour profile side-chunks.",
    steps: [
      "Drop a JPG, PNG, or WebP photo.",
      "Click Remove all metadata.",
      "Save the clean `-clean` copy without overwriting your original.",
    ],
    tips: ["Always remove EXIF metadata before posting home, ID, or school photos online."],
    goodToKnow: "Re-encodes image pixel data safely inside memory without network access.",
  },
  component: View,
};

export default tool;
