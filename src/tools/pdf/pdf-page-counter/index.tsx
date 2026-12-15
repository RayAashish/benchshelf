import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Count PDF pages"
      renderReport={(info) => ({
        headline: `${info.pageCount} ${info.pageCount === 1 ? "page" : "pages"}`,
        detail: info.isEncrypted
          ? "Password-encrypted PDF"
          : `PDF ${info.version} · ${info.totalBytes.toLocaleString()} bytes`,
        rows: [
          { label: "Total pages", value: String(info.pageCount) },
          {
            label: "First page size",
            value: info.pageSizes[0]
              ? `${info.pageSizes[0].widthPt} × ${info.pageSizes[0].heightPt} pt`
              : "Unknown",
          },
          { label: "PDF Version", value: `PDF ${info.version}` },
          { label: "Encrypted", value: info.isEncrypted ? "Yes" : "No" },
        ],
        jsonSummary: {
          pageCount: info.pageCount,
          version: info.version,
          isEncrypted: info.isEncrypted,
          pageSizes: info.pageSizes,
        },
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-page-counter",
  name: "PDF Page Counter",
  category: "pdf",
  description: "Count total pages and check paper sizes and encryption status instantly offline.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf page count", "count pages in pdf", "how many pages pdf"],
  guide: {
    whatItDoes:
      "Reads page directory tables directly from your PDF to show total pages, layout sizes, and whether password protection is enabled.",
    steps: [
      "Drop a PDF document into step 1.",
      "Click Count PDF pages.",
      "Review the count and export JSON if needed.",
    ],
    tips: ["Counts pages instantly even inside large multi-hundred-page PDFs."],
    goodToKnow: "Works strictly offline without rendering page bitmaps.",
  },
  component: View,
};

export default tool;
