import { stripPdfMetadata } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      buttonLabel="Remove PDF metadata"
      outputSuffix="-clean"
      transform={async (bytes) => {
        const out = await stripPdfMetadata(bytes);
        return {
          bytes: out.bytes,
          headline: `Metadata cleared (${out.pageCount} pages)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-remove-metadata",
  name: "PDF Remove Metadata",
  category: "pdf",
  description: "Erase hidden author name, title, software creator, and keyword tags from any PDF.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf remove metadata", "strip pdf author", "clean pdf properties"],
  guide: {
    whatItDoes:
      "Clears Title, Author, Subject, Keywords, Creator, and Producer tags cleanly from document dictionaries before sharing.",
    steps: [
      "Drop a PDF exported from Word, macOS Preview, or Photoshop.",
      "Click Remove PDF metadata.",
      "Save the -clean.pdf copy.",
    ],
    tips: ["Run PDF Inspector afterwards to verify metadata fields read cleanly blank."],
    goodToKnow: "Strips document Info properties locally without flattening text.",
  },
  component: View,
};

export default tool;
