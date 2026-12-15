import { useEffect, useState } from "react";
import {
  inspectImageFile,
  type ImageInspectionSummary,
} from "../../../core/engines/imageEffectsEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [summary, setSummary] = useState<ImageInspectionSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) {
      setSummary(null);
      return;
    }
    let active = true;
    setError(null);
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const parsed = inspectImageFile(bytes, file.name);
        if (active) setSummary(parsed);
      } catch (err) {
        if (active) {
          setSummary(null);
          setError(err instanceof Error ? err.message : "Could not read image metadata.");
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGE" />
          {!file ? (
            <DropZone
              compact
              accept={[".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"]}
              title="Drop an image to inspect metadata"
              subtitle="Checks EXIF, chunks, DPI, and colour details locally"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard
              file={file}
              accept={[".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"]}
              onReplace={setFile}
            />
          )}
        </div>

        {summary && file && (
          <div className="space-y-4">
            <ResultBar
              headline={`${summary.format.toUpperCase()} · ${summary.width} × ${summary.height}`}
              detail={
                summary.hasMetadata
                  ? "Contains EXIF/chunk metadata (GPS or app tags may be present)"
                  : "No hidden EXIF/text metadata markers found"
              }
              actionLabel="Save JSON report"
              onAction={() =>
                void saveOutputFile(
                  new TextEncoder().encode(
                    JSON.stringify({ filename: file.name, ...summary }, null, 2)
                  ),
                  `${file.name.replace(/\.[^.]+$/, "")}-metadata.json`,
                  "application/json"
                )
              }
            />
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Format</dt>
                  <dd className="font-mono font-semibold text-[var(--text)]">
                    {summary.format.toUpperCase()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Dimensions</dt>
                  <dd className="font-mono font-semibold text-[var(--text)]">
                    {summary.width} × {summary.height} ({summary.aspectRatio})
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Embedded DPI</dt>
                  <dd className="font-mono font-semibold text-[var(--text)]">
                    {summary.dpi ? `${summary.dpi} DPI` : "Default (unspecified)"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Metadata Status</dt>
                  <dd className="font-semibold text-[var(--text)]">
                    {summary.hasMetadata ? "Detected (APP1/eXIf/XMP)" : "Clean"}
                  </dd>
                </div>
                {typeof summary.pngBitDepth === "number" && (
                  <div className="flex justify-between">
                    <dt className="text-[var(--muted)]">PNG Channel Info</dt>
                    <dd className="font-mono text-[var(--text)]">
                      {summary.pngBitDepth}-bit · {summary.pngHasAlpha ? "With alpha" : "Opaque"}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">File Size</dt>
                  <dd className="font-mono text-[var(--text)]">
                    {formatBytes(summary.byteLength)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-metadata",
  name: "Image Metadata",
  category: "images",
  description: "Check whether a photo contains hidden EXIF tags, DPI info, or PNG text chunks.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"],
  keywords: ["image metadata", "exif viewer", "photo info", "check exif", "dpi check"],
  guide: {
    whatItDoes:
      "Inspects image containers locally for format details, pixel size, DPI density, alpha flags, and hidden EXIF/XMP metadata markers.",
    steps: [
      "Drop or choose any photo or graphic.",
      "Review the metadata status banner and details table.",
      "Click Save JSON report if you want an audit log.",
    ],
    tips: [
      "If hidden metadata is reported, open Remove Metadata or EXIF Remover before sharing the photo publicly.",
    ],
    goodToKnow: "Inspection runs strictly locally without network access.",
  },
  component: View,
};

export default tool;
