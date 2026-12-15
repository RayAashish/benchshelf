import { createPdfBooklet } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      buttonLabel="Build printable booklet"
      outputSuffix="-booklet"
      transform={async (bytes) => {
        const out = await createPdfBooklet(bytes);
        return {
          bytes: out.bytes,
          headline: `Booklet ready (${out.pageCount} 2-up landscape sides)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-booklet",
  name: "PDF Booklet",
  category: "pdf",
  description:
    "Impose PDF pages automatically into saddle-stitch folding order for duplex booklet printing.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf booklet", "saddle stitch", "zine fold pdf", "fold booklet print"],
  guide: {
    whatItDoes:
      "Reorders pages into true 4-page signature pairs (e.g. 4|1, 2|3) side-by-side on A4 landscape sheets ready to print double-sided and fold in half.",
    steps: [
      "Drop your multi-page booklet or zine PDF.",
      "Click Build printable booklet.",
      "Print the resulting PDF double-sided (flip on short edge) and fold cleanly down the middle.",
    ],
    tips: [
      "Documents not divisible by 4 automatically leave crisp blank inside/back filler slots.",
    ],
    goodToKnow: "Set your printer dialog to 'Flip on Short Edge' when duplex printing.",
  },
  component: View,
};

export default tool;
