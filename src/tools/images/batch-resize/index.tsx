import { useState } from "react";
import { processImage } from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView } from "../../../core/ui";

export async function resizeOneForBatch(
  bytes: Uint8Array,
  filename: string,
  width: number,
  height: number | undefined,
  keepAspect: boolean
) {
  const out = await processImage(bytes, filename, {
    operation: "resize",
    width,
    height,
    keepAspect,
  });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}-${out.width}x${out.height}.${out.format}`,
    bytes: out.bytes,
    mime: `image/${out.format === "jpg" ? "jpeg" : out.format}`,
  };
}

function View() {
  const [width, setWidth] = useState("1200");
  const [keepAspect, setKeepAspect] = useState(true);
  const [height, setHeight] = useState("");
  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="TARGET DIMENSIONS"
      buttonLabel="Resize all images"
      zipName="resized-images.zip"
      controls={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Max width (px)
              <input
                type="number"
                min={16}
                max={8000}
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Max height (optional)
              <input
                type="number"
                min={16}
                max={8000}
                placeholder="Auto"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={keepAspect}
              onChange={(e) => setKeepAspect(e.target.checked)}
            />
            Keep original proportions (prevent stretching)
          </label>
        </div>
      }
      processOne={(bytes, name) =>
        resizeOneForBatch(
          bytes,
          name,
          Math.max(16, Number(width) || 1200),
          height.trim() ? Math.max(16, Number(height)) : undefined,
          keepAspect
        )
      }
    />
  );
}

export const tool: Tool = {
  id: "batch-resize",
  name: "Batch Resize",
  category: "images",
  description: "Resize a whole set of images to fit within your chosen pixel width or height.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp"],
  keywords: ["batch resize", "bulk resize", "resize photos together", "fit width"],
  guide: {
    whatItDoes:
      "Resizes every photo in your queue to match your target width or bounding box while optionally preserving aspect ratio.",
    steps: [
      "Add multiple images to step 1.",
      "Enter a target width (leave height blank for automatic scaling).",
      "Click Resize all images and save the ZIP.",
    ],
    tips: ["1200px wide is ideal for blog posts, emails, and fast slideshows."],
    goodToKnow:
      "Original files are untouched; resized filenames include the final pixel dimensions.",
  },
  component: View,
};

export default tool;
