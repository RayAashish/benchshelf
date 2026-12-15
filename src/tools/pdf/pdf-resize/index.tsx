import { useState } from "react";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

const PAPER_SIZES = {
  a4: { label: "A4 (210 × 297 mm)", w: 595.28, h: 841.89 },
  letter: { label: "US Letter (8.5 × 11 in)", w: 612, h: 792 },
  legal: { label: "Legal (8.5 × 14 in)", w: 612, h: 1008 },
  a5: { label: "A5 (148 × 210 mm)", w: 419.53, h: 595.28 },
} as const;

function View() {
  const [paper, setPaper] = useState<keyof typeof PAPER_SIZES>("a4");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="TARGET PAPER SIZE"
      buttonLabel="Resize all pages"
      outputSuffix={`-${paper}`}
      controls={
        <SegmentedChoice<keyof typeof PAPER_SIZES>
          ariaLabel="Paper size"
          value={paper}
          onChange={setPaper}
          options={Object.entries(PAPER_SIZES).map(([value, spec]) => ({
            value: value as keyof typeof PAPER_SIZES,
            label: spec.label,
          }))}
        />
      }
      transform={async (bytes) => {
        const spec = PAPER_SIZES[paper];
        const out = await cropOrResizePdfPages(bytes, {
          kind: "resize",
          targetWidthPt: spec.w,
          targetHeightPt: spec.h,
        });
        return {
          bytes: out.bytes,
          headline: `Scaled ${out.pageCount} pages to ${paper.toUpperCase()}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-resize",
  name: "PDF Resize",
  category: "pdf",
  description: "Convert PDF pages uniformly to A4, US Letter, Legal, or A5 paper sizes.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf resize", "a4 to letter pdf", "letter to a4", "standardize pdf size"],
  guide: {
    whatItDoes:
      "Rescales and centres mixed-size or foreign-paper PDFs proportionally onto consistent A4, Letter, Legal, or A5 sheets.",
    steps: [
      "Drop a PDF document.",
      "Pick A4, US Letter, Legal, or A5.",
      "Click Resize all pages and save.",
    ],
    tips: [
      "Use A4 or US Letter before printing international forms so paper trays never prompt mismatches.",
    ],
    goodToKnow: "Scales proportionally so text and diagrams never stretch awkwardly.",
  },
  component: View,
};

export default tool;
