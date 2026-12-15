import { reversePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      buttonLabel="Reverse page order"
      outputSuffix="-reversed"
      transform={async (bytes) => {
        const out = await reversePdfPages(bytes);
        return {
          bytes: out.bytes,
          headline: `Reversed ${out.pageCount} pages`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-reverse",
  name: "Reverse PDF Pages",
  category: "pdf",
  description: "Flip a PDF completely back-to-front so the last page becomes page 1.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["reverse pdf pages", "flip page order pdf", "backwards scan pdf"],
  guide: {
    whatItDoes:
      "Reorders all pages in reverse (N down to 1) cleanly while preserving vector text and links.",
    steps: ["Drop your PDF document.", "Click Reverse page order.", "Save the -reversed.pdf copy."],
    tips: ["Handy after feeding a reversed paper stack through an automatic scanner feeder."],
    goodToKnow: "Original PDF stays untouched on your drive.",
  },
  component: View,
};

export default tool;
