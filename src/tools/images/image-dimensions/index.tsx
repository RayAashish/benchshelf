import { useEffect, useState } from "react";
import {
  inspectImageFile,
  type ImageInspectionSummary,
} from "../../../core/engines/imageEffectsEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [info, setInfo] = useState<ImageInspectionSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) {
      setInfo(null);
      return;
    }
    let active = true;
    setError(null);
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const parsed = inspectImageFile(bytes, file.name);
        if (active) setInfo(parsed);
      } catch (err) {
        if (active) {
          setInfo(null);
          setError(err instanceof Error ? err.message : "Could not read image dimensions.");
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
              accept={[".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]}
              title="Drop an image to inspect dimensions"
              subtitle="Instant local header check"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard
              file={file}
              accept={[".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]}
              onReplace={setFile}
            />
          )}
        </div>

        {info && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="mb-3 text-sm font-semibold text-[var(--text)]">Image Measurements</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">Width × Height</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">
                  {info.width} × {info.height} px
                </dd>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">Aspect Ratio</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">{info.aspectRatio}</dd>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">Megapixels</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">{info.megapixels} MP</dd>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">File Size</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">
                  {formatBytes(info.byteLength)}
                </dd>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">Print Size @ 300 DPI</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">
                  {(info.width / 300).toFixed(2)}″ × {(info.height / 300).toFixed(2)}″
                </dd>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3">
                <dt className="text-xs text-[var(--muted)]">Embedded DPI</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text)]">
                  {info.dpi ? `${info.dpi} DPI` : "Not specified"}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-dimensions",
  name: "Image Dimensions",
  category: "images",
  description: "Check exact width, height, aspect ratio, megapixels, and print dimensions locally.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"],
  keywords: ["image dimensions", "pixel size", "aspect ratio", "resolution", "megapixels"],
  guide: {
    whatItDoes:
      "Reads the pixel width, height, aspect ratio, file size, DPI, and print equivalent directly from your image header.",
    steps: [
      "Drop or choose any JPG, PNG, WebP, GIF, or BMP file.",
      "Measurements appear right away with zero processing delay.",
    ],
    tips: ["Compare Print Size @ 300 DPI before sending digital graphics to a print shop."],
    goodToKnow: "Reads image header bytes directly without decoding full pixels into memory.",
  },
  component: View,
};

export default tool;
