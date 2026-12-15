import { deletePdfPages, detectBlankPdfPageNumbers } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      buttonLabel="Find and remove blank pages"
      outputSuffix="-no-blanks"
      transform={async (bytes) => {
        const blanks = await detectBlankPdfPageNumbers(bytes);
        if (blanks.length === 0) {
          return { bytes, headline: "No blank pages found (original kept)" };
        }
        const out = await deletePdfPages(bytes, blanks.join(","));
        return {
          bytes: out.bytes,
          headline: `Removed ${blanks.length} blank ${blanks.length === 1 ? "page" : "pages"} (${blanks.join(", ")})`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-delete-blank",
  name: "PDF Delete Blank",
  category: "pdf",
  description: "Automatically detect and remove empty blank pages from scanned or duplex PDFs.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["delete blank pages pdf", "remove empty pdf pages", "duplex scan cleanup"],
  guide: {
    whatItDoes:
      "Checks every PDF page locally for text objects or dark scanned pixels and strips pages with no visible content.",
    steps: [
      "Drop a PDF exported from a double-sided scanner.",
      "Click Find and remove blank pages.",
      "Review how many blank pages were removed and save.",
    ],
    tips: [
      "Run Document Scan Cleanup on single noisy photos if dust specks trigger false content.",
    ],
    goodToKnow: "If every page has real text or graphics, returns your PDF safely unchanged.",
  },
  component: View,
};

export default tool;
