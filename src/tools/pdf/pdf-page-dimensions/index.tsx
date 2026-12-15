import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Check page sizes"
      renderReport={(info) => ({
        headline: `${info.pageCount} page size${info.pageCount === 1 ? "" : "s"} read`,
        detail: info.pageSizes[0]
          ? `First page: ${info.pageSizes[0].widthPt} × ${info.pageSizes[0].heightPt} pt`
          : "Sizes read from PDF",
        rows: info.pageSizes.slice(0, 24).map((p) => ({
          label: `Page ${p.page}`,
          value: `${p.widthPt} × ${p.heightPt} pt (${Math.round((p.widthPt * 25.4) / 72)} × ${Math.round((p.heightPt * 25.4) / 72)} mm · ${(p.widthPt / 72).toFixed(2)} × ${(p.heightPt / 72).toFixed(2)} in)`,
        })),
        jsonSummary: info.pageSizes,
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-page-dimensions",
  name: "PDF Page Dimensions",
  category: "pdf",
  description: "Inspect every page's width and height in points, millimeters, and inches.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf page size", "pdf dimensions", "a4 letter check", "page width height pt"],
  guide: {
    whatItDoes:
      "Lists exact dimensions per page (A4 is 595×842 pt / 210×297 mm; US Letter is 612×792 pt / 8.5×11 in).",
    steps: [
      "Drop your PDF document.",
      "Click Check page sizes.",
      "Compare page dimensions in points and inches, or save JSON.",
    ],
    tips: ["Spot mixed-size pages quickly before sending a booklet to print."],
    goodToKnow:
      "Reports up to 24 individual page entries in the UI and full list inside Save JSON.",
  },
  component: View,
};

export default tool;
