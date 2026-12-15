import { useState } from "react";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [trimMm, setTrimMm] = useState("12");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="TRIM EDGES"
      buttonLabel="Crop PDF margins"
      outputSuffix="-cropped"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Trim equally from all four edges (mm)
          <input
            type="number"
            min={0}
            max={80}
            value={trimMm}
            onChange={(e) => setTrimMm(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        const pt = Math.max(0, (Number(trimMm) || 0) * (72 / 25.4));
        const out = await cropOrResizePdfPages(bytes, {
          kind: "crop",
          marginLeftPt: pt,
          marginRightPt: pt,
          marginTopPt: pt,
          marginBottomPt: pt,
        });
        return {
          bytes: out.bytes,
          headline: `Cropped ${trimMm || 0} mm from edges (${out.pageCount} pages)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-crop",
  name: "PDF Crop",
  category: "pdf",
  description: "Trim excess white borders uniformly off every page of a PDF.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf crop", "trim pdf margins", "remove white margin pdf"],
  guide: {
    whatItDoes:
      "Updates every page's visible CropBox symmetrically in millimeters to trim excess blank margins for cleaner reading on tablets.",
    steps: [
      "Drop a PDF with wide blank borders.",
      "Enter how many millimeters to trim from all four sides.",
      "Click Crop PDF margins and save.",
    ],
    tips: ["10–15 mm removes most printer border margins neatly without touching body paragraphs."],
    goodToKnow: "Non-destructive CropBox clipping preserves underlying text selectivity.",
  },
  component: View,
};

export default tool;
