import { useState } from "react";
import { arrangePdfNUp } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

function View() {
  const [perSheet, setPerSheet] = useState<"2" | "4" | "6">("2");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="PAGES PER SHEET"
      buttonLabel={`Arrange ${perSheet}-up sheet`}
      outputSuffix={`-${perSheet}up`}
      controls={
        <SegmentedChoice<"2" | "4" | "6">
          ariaLabel="Pages per sheet"
          value={perSheet}
          onChange={setPerSheet}
          options={[
            { value: "2", label: "2 per sheet", hint: "Side-by-side" },
            { value: "4", label: "4 per sheet", hint: "2×2 grid" },
            { value: "6", label: "6 per sheet", hint: "Handout grid" },
          ]}
        />
      }
      transform={async (bytes) => {
        const n = Number(perSheet) as 2 | 4 | 6;
        const out = await arrangePdfNUp(bytes, n);
        return {
          bytes: out.bytes,
          headline: `Arranged onto ${out.pageCount} ${out.pageCount === 1 ? "sheet" : "sheets"}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-n-up",
  name: "PDF N Up",
  category: "pdf",
  description: "Place 2, 4, or 6 PDF pages neatly per sheet to save paper and ink when printing.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf n up", "2 pages per sheet", "4 pages per sheet", "print handouts pdf"],
  guide: {
    whatItDoes:
      "Tiles multiple PDF pages cleanly onto A4 sheets in 2-up, 4-up, or 6-up grids for economical printing.",
    steps: [
      "Drop a slide deck or multi-page document.",
      "Choose 2, 4, or 6 pages per sheet.",
      "Click Arrange sheet and save.",
    ],
    tips: ["Use 2-up Landscape or 4-up for crisp study slides or draft proofreading."],
    goodToKnow: "Preserves crisp vector text even after shrinking.",
  },
  component: View,
};

export default tool;
