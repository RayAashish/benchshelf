import { useState } from "react";
import { rebuildPdfPageOrder } from "../../../core/engines/pdfAdvancedEngine";
import { loadPdfDocument, parsePageRanges } from "../../../core/engines/pdfEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [rangeSpec, setRangeSpec] = useState("1");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="PAGES TO KEEP"
      buttonLabel="Extract pages"
      outputSuffix="-extracted"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Page numbers or ranges to extract (e.g. 1, 3-6)
          <input
            type="text"
            value={rangeSpec}
            onChange={(e) => setRangeSpec(e.target.value)}
            placeholder="1-3, 7"
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        const doc = await loadPdfDocument(bytes);
        const indices = parsePageRanges(rangeSpec, doc.getPageCount());
        const out = await rebuildPdfPageOrder(bytes, indices);
        return {
          bytes: out.bytes,
          headline: `Extracted ${out.pageCount} ${out.pageCount === 1 ? "page" : "pages"}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-extract",
  name: "PDF Extract",
  category: "pdf",
  description: "Pull selected pages or page ranges out of a PDF into a clean new file.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["extract pdf pages", "pull pages out of pdf", "save selected pages pdf"],
  guide: {
    whatItDoes:
      "Copies your selected page ranges (such as 2-5, 9) into a standalone clean PDF without modifying the source.",
    steps: [
      "Drop your PDF document.",
      "Type the page numbers or ranges to extract.",
      "Click Extract pages and save the new PDF.",
    ],
    tips: ["Extract pages in custom order cleanly using comma lists if needed."],
    goodToKnow: "Embedded fonts and links stay crisp on extracted pages.",
  },
  component: View,
};

export default tool;
