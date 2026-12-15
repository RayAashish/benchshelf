import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="playground"
      playgroundKind="html"
      defaultCode="# Hello Benchshelf\n\n- Works offline\n- Sanitized cleanly with DOMPurify"
    />
  );
}

export const tool: Tool = {
  id: "html-playground",
  name: "HTML / CSS / JS Playground",
  category: "developer",
  description: "Preview sanitized HTML and Markdown layouts safely inside Benchshelf.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["html preview", "html sandbox offline", "safe dompurify preview"],
  guide: {
    whatItDoes: "Renders HTML/Markdown input safely through DOMPurify without script execution.",
    steps: ["Edit markup inside the box.", "View formatted output immediately below."],
    tips: ["Unsafe scripts are stripped automatically cleanly."],
    goodToKnow: "Strictly obeys no-inline-script desktop CSP.",
  },
  component: ToolView,
};
