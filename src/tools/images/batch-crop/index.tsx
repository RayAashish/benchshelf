import { useState } from "react";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { processImage } from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView, SegmentedChoice } from "../../../core/ui";

export type BatchCropRatio = "1:1" | "4:3" | "16:9" | "3:2";

export function computeCenterCropRect(
  srcW: number,
  srcH: number,
  ratio: BatchCropRatio
): { x: number; y: number; width: number; height: number } {
  const [rw, rh] =
    ratio === "1:1" ? [1, 1] : ratio === "4:3" ? [4, 3] : ratio === "16:9" ? [16, 9] : [3, 2];
  const targetRatio = rw / rh;
  const srcRatio = srcW / Math.max(1, srcH);
  let width = srcW;
  let height = srcH;
  if (srcRatio > targetRatio) {
    width = Math.max(1, Math.round(srcH * targetRatio));
  } else {
    height = Math.max(1, Math.round(srcW / targetRatio));
  }
  const x = Math.max(0, Math.floor((srcW - width) / 2));
  const y = Math.max(0, Math.floor((srcH - height) / 2));
  return { x, y, width, height };
}

export async function cropOneForBatch(bytes: Uint8Array, filename: string, ratio: BatchCropRatio) {
  const info = inspectImageFile(bytes, filename);
  const rect = computeCenterCropRect(info.width, info.height, ratio);
  const out = await processImage(bytes, filename, {
    operation: "crop",
    cropX: rect.x,
    cropY: rect.y,
    cropWidth: rect.width,
    cropHeight: rect.height,
  });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}-${ratio.replace(":", "x")}.${out.format}`,
    bytes: out.bytes,
    mime: `image/${out.format === "jpg" ? "jpeg" : out.format}`,
  };
}

function View() {
  const [ratio, setRatio] = useState<BatchCropRatio>("1:1");
  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="ASPECT RATIO"
      buttonLabel="Crop all images"
      zipName="cropped-images.zip"
      controls={
        <SegmentedChoice<BatchCropRatio>
          ariaLabel="Crop aspect ratio"
          value={ratio}
          onChange={setRatio}
          options={[
            { value: "1:1", label: "1:1 Square" },
            { value: "4:3", label: "4:3 Photo" },
            { value: "3:2", label: "3:2 Print" },
            { value: "16:9", label: "16:9 Wide" },
          ]}
        />
      }
      processOne={(bytes, name) => cropOneForBatch(bytes, name, ratio)}
    />
  );
}

export const tool: Tool = {
  id: "batch-crop",
  name: "Batch Crop",
  category: "images",
  description:
    "Centre-crop multiple photos cleanly to match a uniform aspect ratio (1:1, 4:3, 16:9).",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["batch crop", "bulk square crop", "center crop aspect ratio", "uniform thumbnails"],
  guide: {
    whatItDoes:
      "Calculates the largest centred rectangle for your chosen aspect ratio on each photo and crops them cleanly in bulk.",
    steps: [
      "Drop several photos of any shape.",
      "Pick 1:1 Square, 4:3 Photo, 3:2 Print, or 16:9 Wide.",
      "Click Crop all images and save the ZIP.",
    ],
    tips: ["Use 1:1 Square to turn mixed product photos into consistent store thumbnails."],
    goodToKnow: "Crops from the geometric centre of each photo so outer margins trim evenly.",
  },
  component: View,
};

export default tool;
