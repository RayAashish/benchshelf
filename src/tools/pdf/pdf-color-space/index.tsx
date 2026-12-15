import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Check colour spaces"
      renderReport={(info) => ({
        headline: info.colorSpaces.join(" · ") || "DeviceRGB",
        detail: info.colorSpaces.includes("DeviceCMYK")
          ? "Print CMYK profiles detected"
          : "Screen RGB / Grayscale profile",
        rows: [
          { label: "Detected spaces", value: info.colorSpaces.join(", ") || "DeviceRGB" },
          {
            label: "Print CMYK present",
            value: info.colorSpaces.includes("DeviceCMYK") ? "Yes" : "No",
          },
          { label: "Pages", value: String(info.pageCount) },
        ],
        jsonSummary: { colorSpaces: info.colorSpaces, pageCount: info.pageCount },
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-color-space",
  name: "PDF Color Space",
  category: "pdf",
  description: "Check whether a PDF uses RGB, print CMYK, Grayscale, or ICC colour profiles.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf color space", "cmyk rgb pdf", "check print cmyk", "icc profile pdf"],
  guide: {
    whatItDoes:
      "Detects declared PDF colour space operators (`DeviceRGB`, `DeviceCMYK`, `DeviceGray`, `ICCBased`, `Separation`) offline.",
    steps: [
      "Drop a PDF brochure or document.",
      "Click Check colour spaces.",
      "Confirm whether RGB (screen) or CMYK (press print) profiles are present.",
    ],
    tips: ["Commercial printers often require `DeviceCMYK` rather than pure screen `DeviceRGB`."],
    goodToKnow: "Reports declared colour tokens from document dictionaries locally.",
  },
  component: View,
};

export default tool;
