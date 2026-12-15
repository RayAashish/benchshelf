import { useState } from "react";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [prefix, setPrefix] = useState("CASE-");
  const [startNumber, setStartNumber] = useState("1");
  const [digits, setDigits] = useState("6");
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="BATES SEQUENCE"
      buttonLabel="Apply Bates numbers"
      outputSuffix="-bates"
      controls={
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs font-medium text-[var(--text)]">
            Prefix
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Start #
            <input
              type="number"
              min={0}
              value={startNumber}
              onChange={(e) => setStartNumber(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Digits
            <input
              type="number"
              min={3}
              max={10}
              value={digits}
              onChange={(e) => setDigits(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
        </div>
      }
      transform={async (bytes) => {
        const out = await stampPdfTextOverlays(bytes, {
          kind: "bates",
          prefix,
          startNumber: Math.max(0, Number(startNumber) || 1),
          digits: Math.max(3, Math.min(10, Number(digits) || 6)),
        });
        return { bytes: out.bytes, headline: `Bates-stamped ${out.pageCount} pages` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-bates",
  name: "PDF Bates",
  category: "pdf",
  description: "Apply sequential legal/accounting Bates IDs (e.g. CASE-000001) across PDF pages.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["bates numbering pdf", "legal bates stamp", "sequential id pdf"],
  guide: {
    whatItDoes:
      "Stamps sequential zero-padded prefix numbers cleanly onto the bottom-right corner of every page for legal discovery or record keeping.",
    steps: [
      "Drop a legal filing, contract, or evidence PDF.",
      "Set prefix (e.g. DOC-), starting index, and zero padding width.",
      "Click Apply Bates numbers and save.",
    ],
    tips: ["Use Start # to resume sequentially across a second binder PDF."],
    goodToKnow: "Zero cloud upload keeps confidential discovery records on your computer.",
  },
  component: View,
};

export default tool;
