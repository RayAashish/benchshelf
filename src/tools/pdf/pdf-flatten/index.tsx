import { useState } from "react";
import { flattenOrRasterizePdf } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";

function View() {
  const [mode, setMode] = useState<"forms" | "rasterize">("forms");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="FLATTEN MODE"
      buttonLabel="Flatten PDF"
      outputSuffix="-flattened"
      controls={
        <SegmentedChoice<"forms" | "rasterize">
          ariaLabel="Flatten strategy"
          value={mode}
          onChange={setMode}
          options={[
            { value: "forms", label: "Flatten form fields", hint: "Keep crisp vector text" },
            {
              value: "rasterize",
              label: "Rasterize all pages",
              hint: "Lock all annotations as images",
            },
          ]}
        />
      }
      transform={async (bytes) => {
        const out = await flattenOrRasterizePdf(bytes, mode === "rasterize");
        return {
          bytes: out.bytes,
          headline:
            mode === "rasterize"
              ? `Rasterized and flattened ${out.pageCount} pages`
              : `Flattened form fields (${out.pageCount} pages)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-flatten",
  name: "PDF Flatten",
  category: "pdf",
  description:
    "Lock filled form fields or bake every page annotation into static non-editable PDFs.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf flatten", "lock form fields pdf", "flatten annotations pdf"],
  guide: {
    whatItDoes:
      "Bakes interactive AcroForm fields directly into page drawings, or rasterizes entire pages cleanly so layered edits cannot be undone.",
    steps: [
      "Drop a filled PDF form or annotated document.",
      "Choose Flatten form fields (keeps sharp selectable text) or Rasterize all pages (locks stamps/signatures permanently).",
      "Click Flatten PDF and save.",
    ],
    tips: [
      "Use Rasterize all pages before sending signed PDFs whose pasted marks should not be movable.",
    ],
    goodToKnow:
      "Rasterize mode increases file size slightly because pages save as crisp embedded images.",
  },
  component: View,
};

export default tool;
