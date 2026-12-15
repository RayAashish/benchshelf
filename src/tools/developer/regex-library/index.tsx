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
          code: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          label: "Email address",
          detail: "Common practical email syntax check",
        },
        {
          code: "^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",
          label: "UUID v4",
          detail: "Canonical lowercase UUID v4",
        },
        {
          code: "^\\d{4}-\\d{2}-\\d{2}$",
          label: "ISO Date",
          detail: "YYYY-MM-DD calendar date format",
        },
        {
          code: "^#[0-9A-Fa-f]{6}$",
          label: "Hex Color",
          detail: "6-digit CSS hex color",
        },
        {
          code: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          label: "URL Slug",
          detail: "Lowercase hyphenated identifier",
        },
        {
          code: "^(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)){3}$",
          label: "IPv4 Address",
          detail: "Strict 0-255 four-octet IPv4",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "regex-library",
  name: "Regex Patterns",
  category: "developer",
  description:
    "Browse and copy battle-tested regular expression patterns (email, UUID, ISO date, IPv4).",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["regex library", "common regex patterns", "email uuid date regex"],
  guide: {
    whatItDoes: "Curated starter regex patterns you can copy directly into Regex Tester.",
    steps: ["Search by data type like email, uuid, or hex.", "Click Copy beside the pattern."],
    tips: ["Test patterns against sample data inside Regex Tester first."],
    goodToKnow: "Readable standard patterns with no catastrophic backtracking.",
  },
  component: ToolView,
};
