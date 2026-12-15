import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create harmonious padding, gap, and margin design tokens from a base unit.",
  steps: [
    "Select your base grid unit (4px or 8px are most common).",
    "Review the visual bar scale from half-step to 16x.",
    "Copy or save the CSS variables block.",
  ],
  tips: [
    "An 8px grid keeps card padding, grid gaps, and section spacing aligned.",
    "Use rem tokens for accessible spacing that adapts to font zoom.",
  ],
  goodToKnow: "All calculations stay on your machine.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="spacing-calculator"
      title="Spacing Calculator"
      description="Generate consistent 4px or 8px spatial scales as CSS custom properties."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "spacing-calculator",
  name: "Spacing Calculator",
  category: "design",
  description: "Generate consistent 4px or 8px spatial scales as CSS custom properties.",
  status: "ready",

  keywords: ["spacing scale", "8pt grid", "4px grid", "design tokens", "padding", "margin"],
  guide: GUIDE,
  component: Component,
};
