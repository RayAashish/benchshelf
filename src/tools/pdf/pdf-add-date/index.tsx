import { useState } from "react";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [dateText, setDateText] = useState(() => new Date().toISOString().slice(0, 10));
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="DATE STAMP"
      buttonLabel="Stamp date onto PDF"
      outputSuffix="-dated"
      controls={
        <label className="block text-xs font-medium text-[var(--text)]">
          Date label (top-right margin of each page)
          <input
            type="text"
            value={dateText}
            onChange={(e) => setDateText(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
          />
        </label>
      }
      transform={async (bytes) => {
        if (!dateText.trim()) throw new Error("Please enter a date label first.");
        const out = await stampPdfTextOverlays(bytes, { kind: "date", dateText });
        return { bytes: out.bytes, headline: `Dated ${out.pageCount} pages` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-add-date",
  name: "PDF Add Date",
  category: "pdf",
  description: "Stamp today's date or any custom date label onto the top corner of every PDF page.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf date stamp", "add date to pdf", "timestamp pdf"],
  guide: {
    whatItDoes:
      "Places a clean date string in the top-right header margin of every PDF page without covering body text.",
    steps: [
      "Drop a PDF form, receipt, or report.",
      "Keep today's ISO date or type any preferred format (e.g. Dec 15, 2026).",
      "Click Stamp date onto PDF and save.",
    ],
    tips: ["Useful for dating scanned receipts or physical paperwork packets before filing."],
    goodToKnow: "Uses local system date only — never pings any time server.",
  },
  component: View,
};

export default tool;
