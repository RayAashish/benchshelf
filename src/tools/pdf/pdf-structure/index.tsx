import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Inspect structure"
      renderReport={(info) => ({
        headline: `${info.objectCount} indirect objects`,
        detail: `${info.pageCount} pages · PDF ${info.version}`,
        rows: [
          { label: "Header spec", value: `%PDF-${info.version}` },
          { label: "Indirect objects", value: String(info.objectCount) },
          { label: "Page tree count", value: String(info.pageCount) },
          { label: "Stream payload", value: `${info.contentStreamBytes.toLocaleString()} bytes` },
          { label: "Producer tag", value: info.producer || "(Not set)" },
        ],
        jsonSummary: info,
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-structure",
  name: "PDF Structure",
  category: "pdf",
  description: "Inspect indirect object count, content stream sizes, and embedded attachments.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf structure", "pdf objects", "pdf tree", "pdf xref"],
  guide: {
    whatItDoes:
      "Reports structural metrics including indirect object counts, page tree entries, declared stream bytes, and embedded file table sizes.",
    steps: [
      "Choose a PDF file.",
      "Click Inspect structure.",
      "Examine object counts and download JSON if auditing.",
    ],
    tips: [
      "High object counts relative to page count often mean incremental saves or unmerged form widgets.",
    ],
    goodToKnow: "100% read-only local scan.",
  },
  component: View,
};

export default tool;
