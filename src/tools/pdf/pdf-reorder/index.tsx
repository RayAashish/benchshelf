import { useState } from "react";
import { rebuildPdfPageOrder } from "../../../core/engines/pdfAdvancedEngine";
import { loadPdfDocument, parsePageRanges } from "../../../core/engines/pdfEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [orderText, setOrderText] = useState("1");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="NEW PAGE ORDER"
      buttonLabel="Reorder pages"
      outputSuffix="-reordered"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Desired page sequence (e.g. 3, 1, 2 or 4-1)
          <input
            type="text"
            value={orderText}
            onChange={(e) => setOrderText(e.target.value)}
            placeholder="2, 1, 3"
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        const doc = await loadPdfDocument(bytes);
        const total = doc.getPageCount();
        const tokens = orderText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
        const indices: number[] = [];
        for (const tok of tokens) {
          const rangeMatch = tok.match(/^(d+)s*-s*(d+)$/);
          if (rangeMatch) {
            const start = Number(rangeMatch[1]);
            const end = Number(rangeMatch[2]);
            if (start < 1 || end < 1 || start > total || end > total) {
              throw new Error(`Page range "${tok}" is outside 1-${total}.`);
            }
            const step = start <= end ? 1 : -1;
            for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
              indices.push(p - 1);
            }
          } else {
            indices.push(...parsePageRanges(tok, total));
          }
        }
        const out = await rebuildPdfPageOrder(bytes, indices);
        return {
          bytes: out.bytes,
          headline: `Reordered into ${out.pageCount} pages`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-reorder",
  name: "PDF Reorder",
  category: "pdf",
  description: "Rearrange PDF pages into any custom order using page numbers or descending ranges.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["reorder pdf pages", "rearrange pdf", "custom page order pdf"],
  guide: {
    whatItDoes:
      "Rebuilds your PDF cleanly in any custom page order you specify, including reversed ranges like 5-1.",
    steps: [
      "Drop a PDF file.",
      "Type the desired sequence (for example 2, 1, 3-5).",
      "Click Reorder pages and save.",
    ],
    tips: ["Prefer dragging page thumbnails visually? Open PDF Organizer instead."],
    goodToKnow: "Allows listing pages multiple times or omitting unwanted pages cleanly.",
  },
  component: View,
};

export default tool;
