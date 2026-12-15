import { useEffect, useState } from "react";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import {
  processImage,
  type ImageFormat,
  type ImageRotateAction,
} from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView, SegmentedChoice } from "../../../core/ui";

// batch-compress
export async function compressOneForBatch(
  bytes: Uint8Array,
  filename: string,
  preset: "smallest" | "balanced" | "best"
) {
  const quality = preset === "smallest" ? 55 : preset === "balanced" ? 78 : 92;
  const out = await processImage(bytes, filename, { operation: "compress", quality });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}-small.${out.format}`,
    bytes: out.bytes,
    mime: `image/${out.format === "jpg" ? "jpeg" : out.format}`,
  };
}

function View() {
  const [preset, setPreset] = useState<"smallest" | "balanced" | "best">("balanced");
  useEffect(() => {}, []);
  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="COMPRESSION"
      buttonLabel="Compress all images"
      zipName="compressed-images.zip"
      controls={
        <SegmentedChoice
          ariaLabel="Batch compression quality"
          value={preset}
          onChange={setPreset}
          options={[
            { value: "smallest", label: "Smallest" },
            { value: "balanced", label: "Balanced" },
            { value: "best", label: "Best quality" },
          ]}
        />
      }
      processOne={(bytes, name) => compressOneForBatch(bytes, name, preset)}
    />
  );
}

export const tool: Tool = {
  id: "batch-compress",
  name: "Batch Compress",
  category: "images",
  description: "Shrink dozens of photos at once and download them together in a ZIP file.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["batch compress", "bulk image compress", "shrink multiple photos", "zip images"],
  guide: {
    whatItDoes:
      "Compresses a folder or selection of images locally with live progress and a Cancel button.",
    steps: [
      "Drop multiple JPG, PNG, or WebP files.",
      "Choose Smallest, Balanced, or Best quality.",
      "Click Compress all images and save the resulting ZIP.",
    ],
    tips: ["Use Balanced when prepping product galleries or email attachments."],
    goodToKnow: "Unreadable files are reported at the end without stopping the rest of your batch.",
  },
  component: View,
};

export default tool;
// Keep unused helper references cleanly unused unless exported if needed later
export type { ImageFormat, ImageRotateAction };
export { inspectImageFile };
