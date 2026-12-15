import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Analyze PDF size"
      renderReport={(info) => {
        const overhead = Math.max(0, info.totalBytes - info.contentStreamBytes);
        return {
          headline: `${(info.totalBytes / 1024).toFixed(1)} KB analyzed`,
          detail: `${info.objectCount} internal objects across ${info.pageCount} pages`,
          rows: [
            { label: "Total file size", value: `${info.totalBytes.toLocaleString()} bytes` },
            {
              label: "Declared streams",
              value: `${info.contentStreamBytes.toLocaleString()} bytes`,
            },
            { label: "XRef & structure overhead", value: `${overhead.toLocaleString()} bytes` },
            { label: "Fonts referenced", value: String(info.fonts.length) },
            { label: "Embedded attachments", value: String(info.attachments.length) },
          ],
          jsonSummary: info,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-size-analyzer",
  name: "PDF Size Analyzer",
  category: "pdf",
  description:
    "See how much of a PDF's size comes from page streams, objects, fonts, and attachments.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf size analyzer", "why is pdf big", "pdf breakdown", "pdf bloat check"],
  guide: {
    whatItDoes:
      "Inspects PDF internal stream lengths, object count, embedded fonts, and file attachments to show where megabytes live.",
    steps: [
      "Drop a large PDF file.",
      "Click Analyze PDF size.",
      "Review stream payload vs structural overhead.",
    ],
    tips: [
      "If total size far exceeds stream size, try Compress PDF or Flatten to strip stale incremental edits.",
    ],
    goodToKnow: "Never modifies or uploads your PDF while scanning.",
  },
  component: View,
};

export default tool;
