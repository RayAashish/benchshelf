import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Photo To Sketch"
      description="Turn portraits and scenes into crisp graphite pencil-style sketches."
      stepLabel="SKETCH"
      buttonLabel="Convert to sketch"
      outputSuffix="-sketch"

      controls={[]}
      buildSpec={() => ({ kind: "sketch" })}
    />
  );
}

export const tool: Tool = {
  id: "photo-to-sketch",
  name: "Photo To Sketch",
  category: "images",
  description: "Turn portraits and scenes into crisp graphite pencil-style sketches.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["sketch", "pencil drawing", "line drawing", "coloring page", "charcoal"],
  guide: {
    whatItDoes:
      "Extracts tonal contours onto clean bright paper so photos resemble hand-drawn graphite pencil outlines.",
    steps: [
      "Choose a well-lit portrait, building, or pet photo.",
      "Click Convert to sketch.",
      "Review the preview and click Save.",
    ],
    tips: ["Great for making printable colouring-page outlines or clean newsletter illustrations."],
    goodToKnow: "Photos with distinct lighting contrast yield sharper sketch lines.",
  },
  component: View,
};

export default tool;
