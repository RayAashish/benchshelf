import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Test balanced heading and body font stacks without external CDN downloads.",
  steps: [
    "Select a pairing preset to preview headline and body hierarchy.",
    "Check readability side by side.",
    "Copy the CSS font-family stack.",
  ],
  tips: [
    "Pair a distinct serif heading with clean sans body text for long articles.",
    "Bundled and OS font stacks render instantaneously with zero layout flash.",
  ],
  goodToKnow: "Uses bundled Inter and native system fonts with zero external requests.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="font-pairing"
      title="Font Pairing"
      description="Preview curated offline heading and body font combinations and copy CSS stacks."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "font-pairing",
  name: "Font Pairing",
  category: "design",
  description: "Preview curated offline heading and body font combinations and copy CSS stacks.",
  status: "ready",

  keywords: ["font pairing", "typography", "fonts", "serif", "sans", "css"],
  guide: GUIDE,
  component: Component,
};
