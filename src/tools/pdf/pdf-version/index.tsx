import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Check PDF version"
      renderReport={(info) => ({
        headline: `PDF ${info.version}`,
        detail:
          Number.parseFloat(info.version) <= 1.7
            ? "Broadly compatible standard spec"
            : "Modern PDF 2.0 specification",
        rows: [
          { label: "Header version", value: `%PDF-${info.version}` },
          { label: "Pages", value: String(info.pageCount) },
          { label: "Encrypted", value: info.isEncrypted ? "Yes" : "No" },
          { label: "Producer", value: info.producer || "(Not recorded)" },
        ],
        jsonSummary: {
          version: info.version,
          pageCount: info.pageCount,
          isEncrypted: info.isEncrypted,
        },
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-version",
  name: "PDF Version",
  category: "pdf",
  description: "Check which PDF specification version (%PDF-1.4, 1.7, 2.0) a file declares.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf version", "check pdf version", "pdf 1.7", "pdf 2.0", "pdf 1.4"],
  guide: {
    whatItDoes:
      "Reads the `%PDF-X.Y` header and structural flags so you know whether legacy viewers or archival systems accept the file.",
    steps: ["Drop a PDF file.", "Click Check PDF version.", "Read compatibility notes."],
    tips: ["PDF 1.4–1.7 files open cleanly across nearly all government and desktop portals."],
    goodToKnow: "Does not modify or re-save the document.",
  },
  component: View,
};

export default tool;
