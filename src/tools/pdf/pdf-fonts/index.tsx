import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="List PDF fonts"
      renderReport={(info) => ({
        headline: `${info.fonts.length} font${info.fonts.length === 1 ? "" : "s"} found`,
        detail: info.fonts.slice(0, 3).join(", ") || "No text fonts referenced",
        rows:
          info.fonts.length > 0
            ? info.fonts.map((f, i) => ({ label: `Font ${i + 1}`, value: f }))
            : [{ label: "Fonts", value: "None detected (scanned or outline-only PDF)" }],
        jsonSummary: { pageCount: info.pageCount, fonts: info.fonts },
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-fonts",
  name: "PDF Fonts",
  category: "pdf",
  description: "List every PostScript font face referenced inside a PDF document.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf fonts", "embedded fonts", "check fonts in pdf", "list fonts"],
  guide: {
    whatItDoes:
      "Scans font dictionaries inside your PDF to list subset and PostScript names of every font used.",
    steps: [
      "Drop a PDF file.",
      "Click List PDF fonts.",
      "Review detected font families or save JSON.",
    ],
    tips: [
      "A `+` prefix (like `ABCDEF+Inter`) indicates an embedded font subset so text prints consistently everywhere.",
    ],
    goodToKnow: "Scanned image-only PDFs contain no text fonts until run through OCR.",
  },
  component: View,
};

export default tool;
