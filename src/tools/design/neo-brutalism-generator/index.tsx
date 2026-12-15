import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Build crisp neo-brutalist card styles with solid hard-edge drop shadows.",
  steps: [
    "Pick border thickness, shadow offset, and corner radius.",
    "Inspect the live preview card.",
    "Copy or save the CSS block.",
  ],
  tips: [
    "Solid unblurred shadows (0px blur) give neo-brutalism its signature punch.",
    "Keep text contrast high against bold accent fills.",
  ],
  goodToKnow: "Runs locally with instant preview.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="neo-brutalism-generator"
      title="Neo-Brutalism Generator"
      description="Generate high-contrast neo-brutalist CSS cards with thick borders and hard shadows."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "neo-brutalism-generator",
  name: "Neo-Brutalism Generator",
  category: "design",
  description:
    "Generate high-contrast neo-brutalist CSS cards with thick borders and hard shadows.",
  status: "ready",

  keywords: ["neo brutalism", "brutalism", "hard shadow", "bold border", "css"],
  guide: GUIDE,
  component: Component,
};
