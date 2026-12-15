import type { Tool } from "../../../core/types";
import { PdfInspectView } from "../../../core/ui/PdfInspectView";

function View() {
  return (
    <PdfInspectView
      title={tool.name}
      description={tool.description}
      buttonLabel="Run full inspection"
      renderReport={(info) => ({
        headline: `PDF ${info.version} · ${info.pageCount} pages`,
        detail: info.isEncrypted ? "Encrypted document" : `${info.objectCount} objects`,
        rows: [
          { label: "Version", value: `PDF ${info.version}` },
          { label: "Pages", value: String(info.pageCount) },
          { label: "Objects", value: String(info.objectCount) },
          { label: "Encrypted", value: info.isEncrypted ? "Yes" : "No" },
          { label: "Title", value: info.title || "(None)" },
          { label: "Author", value: info.author || "(None)" },
          { label: "Creator", value: info.creator || "(None)" },
          { label: "Producer", value: info.producer || "(None)" },
          { label: "Fonts", value: info.fonts.join(", ") || "(None listed)" },
          { label: "Colour spaces", value: info.colorSpaces.join(", ") || "DeviceRGB" },
        ],
        jsonSummary: info,
      })}
    />
  );
}

export const tool: Tool = {
  id: "pdf-inspector",
  name: "PDF Inspector",
  category: "pdf",
  description:
    "Audit PDF version, metadata tags, encryption, fonts, colour spaces, and attachments.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf inspector", "pdf metadata", "pdf audit", "inspect pdf properties"],
  guide: {
    whatItDoes:
      "Reads header version, creator/producer tags, title/author fields, embedded font names, colour models, and attachment metadata locally.",
    steps: [
      "Drop any PDF into step 1.",
      "Click Run full inspection.",
      "Read fields on screen or download the full JSON report.",
    ],
    tips: [
      "Use PDF Remove Metadata afterward if hidden author or software details should be erased.",
    ],
    goodToKnow: "Runs via Rust lopdf inside the desktop app with pure-JS fallback in previews.",
  },
  component: View,
};

export default tool;
