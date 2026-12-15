import { useState } from "react";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [padMm, setPadMm] = useState("15");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="ADD BLANK MARGINS"
      buttonLabel="Add page margins"
      outputSuffix="-margins"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Extra white margin on each edge (mm)
          <input
            type="number"
            min={2}
            max={80}
            value={padMm}
            onChange={(e) => setPadMm(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        const pt = Math.max(4, (Number(padMm) || 15) * (72 / 25.4));
        const out = await cropOrResizePdfPages(bytes, {
          kind: "margins",
          padLeftPt: pt,
          padRightPt: pt,
          padTopPt: pt,
          padBottomPt: pt,
        });
        return {
          bytes: out.bytes,
          headline: `Added ${padMm} mm breathing room (${out.pageCount} pages)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-margins",
  name: "PDF Margins",
  category: "pdf",
  description:
    "Expand every PDF page with extra white margin space for hole-punching or handwritten notes.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf margins", "add whitespace pdf", "padding pdf page", "binder margin"],
  guide: {
    whatItDoes:
      "Expands every PDF page canvas outward cleanly and centres the existing vector page inside fresh white margins.",
    steps: [
      "Drop a tight-margin PDF.",
      "Choose how many millimeters of blank padding to add around all sides.",
      "Click Add page margins and save.",
    ],
    tips: [
      "15–20 mm margin expansion leaves clean room for handwritten study notes or printer bleed.",
    ],
    goodToKnow: "Adds pure white padding without scaling down your original page text.",
  },
  component: View,
};

export default tool;
