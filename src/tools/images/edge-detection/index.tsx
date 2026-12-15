import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Edge Detection"
      description="Trace crisp outlines and contours from any photo using Sobel filters."
      stepLabel="EDGE FILTER"
      buttonLabel="Detect edges"
      outputSuffix="-edges"

      controls={[]}
      buildSpec={() => ({ kind: "edge-detection" })}
    />
  );
}

export const tool: Tool = {
  id: "edge-detection",
  name: "Edge Detection",
  category: "images",
  description: "Trace crisp outlines and contours from any photo using Sobel filters.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["edge", "sobel", "outline", "contour", "line art", "trace"],
  guide: {
    whatItDoes:
      "Measures sudden brightness changes across pixels to highlight outlines and structure while smoothing flat areas dark.",
    steps: [
      "Choose a photo with distinct shapes or architecture.",
      "Click Detect edges to compute Sobel gradients.",
      "Inspect the contour map and save.",
    ],
    tips: ["Works best on well-lit objects with clear silhouettes."],
    goodToKnow:
      "Produces white-on-black outlines; pair with Invert Image if you prefer black lines on white.",
  },
  component: View,
};

export default tool;
