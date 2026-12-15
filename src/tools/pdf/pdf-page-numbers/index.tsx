import { useState } from "react";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

function View() {
  const [format, setFormat] = useState<"number" | "page-of-total">("page-of-total");
  const [position, setPosition] = useState<"bottom-center" | "bottom-right">("bottom-center");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="NUMBER FORMAT & PLACEMENT"
      buttonLabel="Add page numbers"
      outputSuffix="-numbered"
      controls={
        <div className="space-y-3">
          <SegmentedChoice<"page-of-total" | "number">
            ariaLabel="Page number format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "page-of-total", label: "Page 1 of N" },
              { value: "number", label: "1, 2, 3…" },
            ]}
          />
          <SegmentedChoice<"bottom-center" | "bottom-right">
            ariaLabel="Page number position"
            value={position}
            onChange={setPosition}
            options={[
              { value: "bottom-center", label: "Bottom centre" },
              { value: "bottom-right", label: "Bottom right" },
            ]}
          />
        </div>
      }
      transform={async (bytes) => {
        const out = await stampPdfTextOverlays(bytes, { kind: "page-numbers", format, position });
        return { bytes: out.bytes, headline: `Numbered ${out.pageCount} pages` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-page-numbers",
  name: "PDF Page Numbers",
  category: "pdf",
  description: "Stamp clean centered or right-aligned page numbers across every page of a PDF.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf page numbers", "number pages pdf", "add page numbers"],
  guide: {
    whatItDoes:
      "Draws crisp Helvetica labels (1, 2, 3 or Page 1 of N) inside the bottom margin of every page.",
    steps: [
      "Drop your PDF document.",
      "Choose simple numbers or Page X of N, plus bottom alignment.",
      "Click Add page numbers and save.",
    ],
    tips: ["Pair with PDF Margins first if content currently extends to the very bottom edge."],
    goodToKnow: "Runs directly on vector PDF pages without rasterizing text.",
  },
  component: View,
};

export default tool;
