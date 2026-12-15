import { useState } from "react";
import { processImage } from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView, SegmentedChoice } from "../../../core/ui";

export async function processPipelineForBatch(
  bytes: Uint8Array,
  filename: string,
  opts: { maxWidth: number; format: "jpg" | "png" | "webp"; quality: number }
) {
  const resized = await processImage(bytes, filename, {
    operation: "resize",
    width: opts.maxWidth,
    keepAspect: true,
    format: "png",
  });
  const converted = await processImage(resized.bytes, "stage.png", {
    operation: "convert",
    format: opts.format,
    quality: opts.quality,
    background: opts.format === "jpg" ? "#FFFFFF" : undefined,
  });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}.${converted.format}`,
    bytes: converted.bytes,
    mime: `image/${converted.format === "jpg" ? "jpeg" : converted.format}`,
  };
}

function View() {
  const [maxWidth, setMaxWidth] = useState("1600");
  const [format, setFormat] = useState<"jpg" | "png" | "webp">("webp");
  const [quality, setQuality] = useState(82);

  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="PIPELINE SETTINGS"
      buttonLabel="Process all images"
      zipName="processed-images.zip"
      controls={
        <div className="space-y-4">
          <SegmentedChoice<"jpg" | "png" | "webp">
            ariaLabel="Output image format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "webp", label: "WebP" },
              { value: "jpg", label: "JPG" },
              { value: "png", label: "PNG" },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Max width (px)
              <input
                type="number"
                min={64}
                max={8000}
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Quality ({quality}%)
              <input
                type="range"
                min={40}
                max={100}
                step={2}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-4 h-2 w-full accent-[var(--accent)]"
              />
            </label>
          </div>
        </div>
      }
      processOne={(bytes, name) =>
        processPipelineForBatch(bytes, name, {
          maxWidth: Math.max(64, Number(maxWidth) || 1600),
          format,
          quality,
        })
      }
    />
  );
}

export const tool: Tool = {
  id: "batch-images",
  name: "Batch Images",
  category: "images",
  description:
    "Run resize, format conversion, and compression together over dozens of photos at once.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp"],
  keywords: ["batch images", "bulk image workflow", "resize and convert batch", "multi tool image"],
  guide: {
    whatItDoes:
      "Combines proportional resizing, format conversion, and quality optimization in one automated bulk pass.",
    steps: [
      "Drop a collection of images into the queue.",
      "Choose your target format, max pixel width, and compression quality.",
      "Click Process all images and save the final ZIP.",
    ],
    tips: ["Using 1600px max width + WebP at 82% is a balanced web publishing preset."],
    goodToKnow:
      "You can cancel cleanly mid-batch; completed files stay safe in memory until downloaded.",
  },
  component: View,
};

export default tool;
