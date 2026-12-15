import { useEffect, useState } from "react";
import {
  detectImageFormat,
  FORMAT_TO_MIME,
  type ImageFormat,
} from "../../../core/engines/imageEngine";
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

function ExifRemoverView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    summary: string;
    filename: string;
    format: ImageFormat;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file]);

  const handleClean = async () => {
    if (!file) {
      setError("Please choose a photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const fmt = detectImageFormat(bytes, file.name) ?? "jpg";
      const out = await stripImageExif(bytes, file.name);
      setResult({
        bytes: out.bytes,
        summary: out.summary,
        filename: replaceExtension(file.name, fmt, "-clean"),
        format: fmt,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not clean metadata from that photo.");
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
              accept={tool.accepts}
              title="Drop a photo here"
              subtitle="Removes GPS location, camera model, and hidden EXIF tags"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleClean()} loading={loading} disabled={!file}>
          Remove EXIF metadata
        </PrimaryButton>

        {result && (
          <ResultBar
            headline="Done. Photo cleaned"
            detail={`${result.summary} · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel="Save clean photo"
            onAction={() =>
              void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "exif-remover",
  name: "EXIF Remover",
  category: "security",
  description:
    "Strip GPS location, camera details, and hidden metadata from photos before sharing.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["exif", "metadata", "privacy", "gps", "location", "strip", "photo"],
  guide: {
    whatItDoes:
      "Strips camera, GPS location, phone model, and EXIF/XMP/IPTC metadata losslessly from photos.",
    steps: [
      "Drop a JPG, PNG, or WebP photo in step 1.",
      "Press Remove metadata.",
      "Save your clean privacy-safe copy.",
    ],
    tips: ["Great before posting photos publicly or sharing files with people outside your team."],
    goodToKnow:
      "Lossless segment stripping does not re-encode pixels, preserving 100% image quality.",
  },

  component: ExifRemoverView,
};

export default tool;
