import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="table"
      rows={[
        {
          code: "10 (0x0A)",
          label: "LF (\\n)",
          detail: "Line feed / Unix & macOS newline",
        },
        {
          code: "13 (0x0D)",
          label: "CR (\\r)",
          detail: "Carriage return (CRLF Windows ends)",
        },
        {
          code: "9 (0x09)",
          label: "TAB (\\t)",
          detail: "Horizontal tab character",
        },
        {
          code: "32 (0x20)",
          label: "SPACE",
          detail: "Standard printable space",
        },
        {
          code: "48-57",
          label: "0 - 9",
          detail: "ASCII decimal digits (0x30 - 0x39)",
        },
        {
          code: "65-90",
          label: "A - Z",
          detail: "ASCII uppercase letters (0x41 - 0x5A)",
        },
        {
          code: "97-122",
          label: "a - z",
          detail: "ASCII lowercase letters (0x61 - 0x7A)",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "ascii-table",
  name: "ASCII Table",
  category: "developer",
  description: "Browse decimal, hex, binary, and printable symbols of the ASCII standard offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["ascii chart", "ascii table codes", "control characters list"],
  guide: {
    whatItDoes: "Searchable quick reference of standard 0-127 ASCII codes.",
    steps: ["Type a number, hex byte, or symbol name to filter.", "Click Copy beside any row."],
    tips: ["Great for debugging newline (10/0x0A) vs carriage return (13/0x0D)."],
    goodToKnow: "Bundled offline reference data.",
  },
  component: ToolView,
};
