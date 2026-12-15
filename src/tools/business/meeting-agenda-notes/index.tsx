import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Document meeting agendas, owners, and action items into a tidy PDF.",
  steps: [
    "Enter your meeting title and bullet points.",
    "Click Run locally to format and generate the PDF.",
    "Save your meeting-notes.pdf locally.",
  ],
  tips: [
    "Include owners in parentheses like '(Alex)' next to each action item.",
    "Copy the text block anytime to paste into email.",
  ],
  goodToKnow: "Notes never leave your computer.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="meeting-agenda-notes"
      title="Meeting Agenda & Notes PDF"
      description="Turn meeting topics, decisions, and action items into a clean printable PDF summary."
    />
  );
}

export const tool: Tool = {
  id: "meeting-agenda-notes",
  name: "Meeting Agenda & Notes PDF",
  category: "business",
  description:
    "Turn meeting topics, decisions, and action items into a clean printable PDF summary.",
  status: "ready",

  keywords: ["meeting notes", "agenda", "action items", "minutes pdf", "business"],
  guide: GUIDE,
  component: Component,
};
