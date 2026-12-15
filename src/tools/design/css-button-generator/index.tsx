import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Customize button colors, padding, and corner radius with live HTML/CSS code.",
  steps: [
    "Type your button label and pick fill and text colors.",
    "Adjust horizontal padding and corner radius.",
    "Copy the HTML and CSS block.",
  ],
  tips: [
    "Keep at least 44px touch height on mobile buttons.",
    "Verify contrast with Contrast Checker before shipping.",
  ],
  goodToKnow: "Zero external frameworks required in the generated snippet.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="css-button-generator"
      title="CSS Button Generator"
      description="Style a clean button with live padding, color, and hover states in ready HTML and CSS."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "css-button-generator",
  name: "CSS Button Generator",
  category: "design",
  description:
    "Style a clean button with live padding, color, and hover states in ready HTML and CSS.",
  status: "ready",

  keywords: ["button", "css button", "cta", "hover", "html", "ui"],
  guide: GUIDE,
  component: Component,
};
