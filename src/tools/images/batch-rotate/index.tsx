import { useState } from "react";
import { processImage, type ImageRotateAction } from "../../../core/engines/imageEngine";
import type { Tool } from "../../../core/types";
import { BatchImageView, SegmentedChoice } from "../../../core/ui";

export async function rotateOneForBatch(
  bytes: Uint8Array,
  filename: string,
  rotateAction: ImageRotateAction
) {
  const out = await processImage(bytes, filename, {
    operation: "rotate",
    rotateAction,
  });
  const stem = filename.replace(/\.[^.]+$/, "");
  return {
    name: `${stem}-${rotateAction}.${out.format}`,
    bytes: out.bytes,
    mime: `image/${out.format === "jpg" ? "jpeg" : out.format}`,
  };
}

function View() {
  const [action, setAction] = useState<ImageRotateAction>("cw90");
  return (
    <BatchImageView
      title={tool.name}
      description={tool.description}
      step2Label="ROTATE OR FLIP"
      buttonLabel="Rotate all images"
      zipName="rotated-images.zip"
      controls={
        <SegmentedChoice<ImageRotateAction>
          ariaLabel="Rotation angle"
          value={action}
          onChange={setAction}
          options={[
            { value: "cw90", label: "90° right" },
            { value: "ccw90", label: "90° left" },
            { value: "180", label: "180°" },
            { value: "flip-h", label: "Flip horizontal" },
          ]}
        />
      }
      processOne={(bytes, name) => rotateOneForBatch(bytes, name, action)}
    />
  );
}

export const tool: Tool = {
  id: "batch-rotate",
  name: "Batch Rotate",
  category: "images",
  description: "Rotate or mirror a whole group of photos by 90°, 180°, or mirror flip at once.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["batch rotate", "bulk rotate", "flip multiple photos", "fix sideways photos"],
  guide: {
    whatItDoes:
      "Rotates or mirrors every photo in your selection locally and outputs them neatly inside a ZIP file.",
    steps: [
      "Drop sideways or upside-down photos.",
      "Pick 90° right, 90° left, 180°, or Flip horizontal.",
      "Click Rotate all images and save the ZIP.",
    ],
    tips: ["Great for fixing scans exported sideways from flat-bed scanners."],
    goodToKnow: "Images stay on your computer through every step.",
  },
  component: View,
};

export default tool;
