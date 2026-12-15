import { useState } from "react";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("Confidential Draft");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="HEADER & FOOTER TEXT"
      buttonLabel="Add header & footer"
      outputSuffix="-headers"
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text)]">
            Top header (optional)
            <input
              type="text"
              value={headerText}
              onChange={(e) => setHeaderText(e.target.value)}
              placeholder="e.g. Project Overview"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Bottom footer (optional)
            <input
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              placeholder="e.g. Internal Use Only"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
        </div>
      }
      transform={async (bytes) => {
        if (!headerText.trim() && !footerText.trim()) {
          throw new Error("Please enter header or footer text first.");
        }
        const out = await stampPdfTextOverlays(bytes, {
          kind: "header-footer",
          headerText,
          footerText,
        });
        return { bytes: out.bytes, headline: `Updated ${out.pageCount} pages` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-header-footer",
  name: "PDF Header Footer",
  category: "pdf",
  description: "Add consistent running headers and footers across every page of a PDF.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf header", "pdf footer", "running title pdf", "draft footer pdf"],
  guide: {
    whatItDoes:
      "Places crisp small-type text in the top and/or bottom margin across all PDF pages.",
    steps: [
      "Drop a PDF file.",
      "Type a top header, bottom footer, or both.",
      "Click Add header & footer and save.",
    ],
    tips: ["Leave either field blank if you only want a top header or only a bottom footer."],
    goodToKnow: "Standard ASCII/Latin text draws crisply onto vector pages without resizing.",
  },
  component: View,
};

export default tool;
