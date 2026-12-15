import { useEffect, useState } from "react";
import {
  inspectImageFile,
  type ImageInspectionSummary,
} from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [zoom, setZoom] = useState<"fit" | "100" | "200">("fit");
  const [checkerboard, setCheckerboard] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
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
      setPreviewUrl(null);
      setInfo(null);
      return;
    }
    let active = true;
    let urlToRevoke: string | null = null;
    setError(null);
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const parsed = inspectImageFile(bytes, file.name);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        const url = URL.createObjectURL(
          new Blob([copy.buffer], { type: FORMAT_TO_MIME[parsed.format] })
        );
        if (active) {
          urlToRevoke = url;
          setInfo(parsed);
          setPreviewUrl(url);
        } else {
          URL.revokeObjectURL(url);
        }
      } catch (err) {
        if (active) {
          setInfo(null);
          setPreviewUrl(null);
          setError(err instanceof Error ? err.message : "Could not display that image.");
        }
      }
    })();
    return () => {
      active = false;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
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
              title="Drop an image to view clearly"
              subtitle="Inspect pixels, transparency, and exact dimensions"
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

        {previewUrl && info && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedChoice<"fit" | "100" | "200">
                ariaLabel="Zoom level"
                value={zoom}
                onChange={setZoom}
                options={[
                  { value: "fit", label: "Fit width" },
                  { value: "100", label: "100% pixels" },
                  { value: "200", label: "200% zoom" },
                ]}
              />
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={checkerboard}
                  onChange={(e) => setCheckerboard(e.target.checked)}
                />
                Transparency grid
              </label>
            </div>

            <div
              className="max-h-[480px] overflow-auto rounded-2xl border border-[var(--border)] p-4"
              style={
                checkerboard
                  ? {
                      backgroundImage:
                        "linear-gradient(45deg, #e5e5e0 25%, transparent 25%), linear-gradient(-45deg, #e5e5e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e5e0 75%), linear-gradient(-45deg, transparent 75%, #e5e5e0 75%)",
                      backgroundSize: "16px 16px",
                      backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
                    }
                  : undefined
              }
            >
              <img
                src={previewUrl}
                alt={file?.name ?? "Image preview"}
                style={
                  zoom === "fit"
                    ? { maxWidth: "100%", height: "auto" }
                    : {
                        width: zoom === "200" ? info.width * 2 : info.width,
                        maxWidth: "none",
                        imageRendering: zoom === "200" ? "pixelated" : "auto",
                      }
                }
                className="mx-auto block rounded-md"
              />
            </div>

            <p className="text-xs text-[var(--muted)]">
              {info.format.toUpperCase()} · {info.width} × {info.height} px ({info.aspectRatio}) ·{" "}
              {formatBytes(info.byteLength)}
            </p>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-viewer",
  name: "Image Viewer",
  category: "images",
  description: "Inspect PNG, JPG, WebP, GIF, and BMP images at 100% or 200% pixel zoom offline.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"],
  keywords: ["image viewer", "open image", "pixel zoom", "inspect transparency"],
  guide: {
    whatItDoes:
      "Displays local images inside a clean canvas with a toggleable transparency checkerboard and exact 1:1 or 2:1 pixel zoom.",
    steps: [
      "Drop any photo, sprite, icon, or screenshot.",
      "Switch between Fit width, 100% pixels, and 200% zoom.",
      "Toggle the Transparency grid to inspect edge alpha quality.",
    ],
    tips: ["Use 200% zoom to check crisp pixel-art edges or transparent logo cutouts."],
    goodToKnow: "Images stay completely in local memory and close cleanly when you leave.",
  },
  component: View,
};

export default tool;
