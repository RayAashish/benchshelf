import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Clean pasted text by stripping hidden Unicode characters, HTML tags, and smart quotes.",
  steps: [
    "Paste messy text from documents or web pages.",
    "Click Run locally.",
    "Copy the stripped plain text back to your clipboard.",
  ],
  tips: [
    "Removes invisible zero-width joiners and non-breaking spaces that often break code editors.",
    "Turns curly quotes and em-dashes into clean ASCII equivalents.",
  ],
  goodToKnow: "Text stays strictly on your computer.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="clipboard-cleaner"
      title="Clipboard Cleaner"
      description="Strip rich HTML tags, curly quotes, non-breaking spaces, zero-width characters, and extra gaps."
    />
  );
}

export const tool: Tool = {
  id: "clipboard-cleaner",
  name: "Clipboard Cleaner",
  category: "text",
  description:
    "Strip rich HTML tags, curly quotes, non-breaking spaces, zero-width characters, and extra gaps.",
  status: "ready",
  accepts: [".txt", ".html"],
  keywords: ["clipboard cleaner", "strip formatting", "plain text", "zero width space"],
  guide: GUIDE,
  component: Component,
};
