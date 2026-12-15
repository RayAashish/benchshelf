import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Dial in box-shadow depth with instant visual feedback.",
  steps: [
    "Adjust X/Y offset, blur, and spread sliders.",
    "Choose shadow color and opacity or toggle Inset.",
    "Copy or save the box-shadow CSS line.",
  ],
  tips: [
    "Use subtle opacity (0.08–0.18) and negative spread for modern UI cards.",
    "Dark themes look cleaner with dark borders rather than heavy shadows.",
  ],
  goodToKnow: "Computed locally with zero dependencies.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="css-shadow"
      title="CSS Shadow"
      description="Design soft, crisp box shadows with offset, blur, spread, and inset controls."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "css-shadow",
  name: "CSS Shadow",
  category: "design",
  description: "Design soft, crisp box shadows with offset, blur, spread, and inset controls.",
  status: "ready",

  keywords: ["box shadow", "css shadow", "elevation", "drop shadow", "card shadow"],
  guide: GUIDE,
  component: Component,
};
