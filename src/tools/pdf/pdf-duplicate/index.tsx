import { useState } from "react";
import { duplicatePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

function View() {
  const [copies, setCopies] = useState(2);
  const [mode, setMode] = useState<"whole-doc" | "each-page">("each-page");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="DUPLICATION PATTERN"
      buttonLabel="Duplicate pages"
      outputSuffix="-duplicated"
      controls={
        <div className="space-y-4">
          <SegmentedChoice<"each-page" | "whole-doc">
            ariaLabel="Duplication layout"
            value={mode}
            onChange={setMode}
            options={[
              { value: "each-page", label: "Repeat each page (1,1,2,2…)" },
              { value: "whole-doc", label: "Repeat whole file (1,2,1,2…)" },
            ]}
          />
          <label className="block text-xs font-medium text-[var(--text)]">
            Copies ({copies}×)
            <input
              type="range"
              min={2}
              max={10}
              value={copies}
              onChange={(e) => setCopies(Number(e.target.value))}
              className="mt-2 h-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>
      }
      transform={async (bytes) => {
        const out = await duplicatePdfPages(bytes, copies, mode);
        return {
          bytes: out.bytes,
          headline: `Built ${out.pageCount}-page duplicated PDF`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-duplicate",
  name: "PDF Duplicate",
  category: "pdf",
  description: "Repeat each page or the entire PDF multiple times cleanly for multi-copy printing.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["duplicate pdf pages", "repeat pages pdf", "clone pdf pages"],
  guide: {
    whatItDoes:
      "Repeats either every individual page side-by-side (1,1,2,2) or the complete sequence (1,2,1,2) up to 10× cleanly.",
    steps: [
      "Drop a PDF ticket, label sheet, or handout.",
      "Choose whether to repeat each page or repeat the whole file, and set copy count.",
      "Click Duplicate pages and save.",
    ],
    tips: [
      "Combine a 1-page ticket duplicated 4× with PDF N-Up afterward to print 4 tickets onto one page.",
    ],
    goodToKnow: "Shares PDF resources efficiently without inflating vector graphics.",
  },
  component: View,
};

export default tool;
