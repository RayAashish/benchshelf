import { useState } from "react";
import { processImage, type ImageFormat } from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView, SegmentedChoice } from "../../../core/ui";

export async function convertOneForBatch(
  bytes: Uint8Array,
  filename: string,
  fmt: "jpg" | "png" | "webp"
) {
  const out = await processImage(bytes, filename, {
    operation: "convert",
    format: fmt,
    quality: 86,
    background: fmt === "jpg" ? "#FFFFFF" : undefined,
  });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}.${out.format}`,
    bytes: out.bytes,
    mime: `image/${out.format === "jpg" ? "jpeg" : out.format}`,
  };
}

function View() {
  const [fmt, setFmt] = useState<"jpg" | "png" | "webp">("jpg");
  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="TARGET FORMAT"
      buttonLabel="Convert all images"
      zipName="converted-images.zip"
      controls={
        <SegmentedChoice<"jpg" | "png" | "webp">
          ariaLabel="Target image format"
          value={fmt}
          onChange={setFmt}
          options={[
            { value: "jpg", label: "JPG" },
            { value: "png", label: "PNG" },
            { value: "webp", label: "WebP" },
          ]}
        />
      }
      processOne={(bytes, name) => convertOneForBatch(bytes, name, fmt)}
    />
  );
}

export const tool: Tool = {
  id: "batch-convert",
  name: "Batch Convert",
  category: "images",
  description: "Convert dozens of images into JPG, PNG, or WebP together and save as one ZIP.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif"],
  keywords: ["batch convert", "bulk image converter", "convert folder to jpg", "png batch"],
  guide: {
    whatItDoes:
      "Converts every dropped image into your chosen output format and bundles them neatly into a ZIP archive.",
    steps: [
      "Drop multiple image files into the list.",
      "Pick JPG, PNG, or WebP as the target format.",
      "Click Convert all images and save the resulting ZIP.",
    ],
    tips: ["Use PNG for transparent icons and JPG or WebP for smaller photo collections."],
    goodToKnow: "Transparent areas turn solid white automatically when converting to JPG.",
  },
  component: View,
};

export default tool;
export type { ImageFormat };
