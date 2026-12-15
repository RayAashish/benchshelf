import { useState } from "react";
import { extractOddOrEvenPdfPages } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

function View() {
  const [parity, setParity] = useState<"odd" | "even">("odd");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="WHICH PAGES"
      buttonLabel={`Extract ${parity} pages`}
      outputSuffix={`-${parity}`}
      controls={
        <SegmentedChoice<"odd" | "even">
          ariaLabel="Odd or even pages"
          value={parity}
          onChange={setParity}
          options={[
            { value: "odd", label: "Odd pages (1, 3, 5…)" },
            { value: "even", label: "Even pages (2, 4, 6…)" },
          ]}
        />
      }
      transform={async (bytes) => {
        const out = await extractOddOrEvenPdfPages(bytes, parity);
        return {
          bytes: out.bytes,
          headline: `Extracted ${out.pageCount} ${parity} ${out.pageCount === 1 ? "page" : "pages"}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-extract-odd-even",
  name: "PDF Extract Odd Even",
  category: "pdf",
  description: "Keep only odd pages (1, 3, 5…) or even pages (2, 4, 6…) from a PDF.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["odd even pdf", "extract odd pages", "extract even pages", "duplex helper"],
  guide: {
    whatItDoes:
      "Splits out every odd-numbered or even-numbered page cleanly for single-sided printers or duplex cleanup.",
    steps: ["Drop a multi-page PDF.", "Choose Odd pages or Even pages.", "Click Extract and save."],
    tips: ["Combine odd + reversed even scans afterward using PDF Interleave."],
    goodToKnow: "Single-page PDFs contain no even pages.",
  },
  component: View,
};

export default tool;
