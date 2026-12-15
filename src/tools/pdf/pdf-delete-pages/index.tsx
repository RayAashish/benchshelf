import { useState } from "react";
import { deletePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [rangeSpec, setRangeSpec] = useState("1");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="PAGES TO REMOVE"
      buttonLabel="Delete selected pages"
      outputSuffix="-trimmed"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Page numbers or ranges to remove (e.g. 1, 3-5)
          <input
            type="text"
            value={rangeSpec}
            onChange={(e) => setRangeSpec(e.target.value)}
            placeholder="1, 4-6"
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        const out = await deletePdfPages(bytes, rangeSpec);
        return {
          bytes: out.bytes,
          headline: `Kept ${out.pageCount} remaining ${out.pageCount === 1 ? "page" : "pages"}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-delete-pages",
  name: "Delete PDF Pages",
  category: "pdf",
  description: "Remove unwanted pages or ranges from any PDF without re-exporting.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["delete pdf pages", "remove pages pdf", "trim pdf pages"],
  guide: {
    whatItDoes:
      "Drops the page numbers or ranges you list (such as 2, 5-7) cleanly while preserving vector quality on kept pages.",
    steps: [
      "Drop your PDF document.",
      "Type the page numbers or ranges to delete (comma-separated).",
      "Click Delete selected pages and save.",
    ],
    tips: ["Check total page count beside step 1 before picking ranges."],
    goodToKnow: "Prevents accidentally deleting every page in a PDF.",
  },
  component: View,
};

export default tool;
