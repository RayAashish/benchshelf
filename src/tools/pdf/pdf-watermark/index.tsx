import { useState } from "react";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.25);
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="WATERMARK TEXT"
      buttonLabel="Add watermark to PDF"
      outputSuffix="-watermarked"
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text)]">
            Watermark label
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Opacity ({Math.round(opacity * 100)}%)
            <input
              type="range"
              min={0.1}
              max={0.75}
              step={0.05}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="mt-1 h-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>
      }
      transform={async (bytes) => {
        const out = await stampPdfTextOverlays(bytes, {
          kind: "watermark",
          text,
          opacity,
          angleDeg: 35,
        });
        return { bytes: out.bytes, headline: `Watermarked ${out.pageCount} pages` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-watermark",
  name: "PDF Watermark",
  category: "pdf",
  description:
    "Place a translucent diagonal DRAFT or CONFIDENTIAL watermark across every PDF page.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf watermark", "draft stamp pdf", "confidential pdf stamp"],
  guide: {
    whatItDoes:
      "Stamps semi-transparent diagonal text across the centre of each PDF page while keeping underlying content readable.",
    steps: [
      "Drop your PDF document.",
      "Type your watermark text and adjust opacity.",
      "Click Add watermark to PDF and save.",
    ],
    tips: ["15–30% opacity ensures recipients can still read fine body copy underneath cleanly."],
    goodToKnow: "Vector stamp adds negligible extra file size.",
  },
  component: View,
};

export default tool;
