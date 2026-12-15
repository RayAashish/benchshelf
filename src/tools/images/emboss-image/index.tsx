import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Emboss Image"
      description="Give graphics a carved 3D relief texture like stamped metal or stone."
      stepLabel="EMBOSS"
      buttonLabel="Emboss image"
      outputSuffix="-embossed"

      controls={[]}
      buildSpec={() => ({ kind: "emboss" })}
    />
  );
}

export const tool: Tool = {
  id: "emboss-image",
  name: "Emboss Image",
  category: "images",
  description: "Give graphics a carved 3D relief texture like stamped metal or stone.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["emboss", "relief", "3d texture", "carved", "bevel"],
  guide: {
    whatItDoes:
      "Uses directional highlight and shadow slopes around every edge to mimic raised embossed paper or metal.",
    steps: [
      "Select a photo or bold logo.",
      "Click Emboss image.",
      "Compare the carved relief look and save.",
    ],
    tips: ["Text graphics and geometric emblems emboss especially cleanly."],
    goodToKnow: "All convolution runs locally on pixels without network requests.",
  },
  component: View,
};

export default tool;
