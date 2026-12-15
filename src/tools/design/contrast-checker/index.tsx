import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Measure WCAG color contrast between foreground text and a background surface.",
  steps: [
    "Pick or enter your text color.",
    "Pick your background color.",
    "Check the live preview and AA/AAA pass badges.",
  ],
  tips: [
    "Aim for at least 4.5:1 on body text and 3.0:1 on large headings.",
    "Pair near-black charcoal instead of pure #000000 for softer screens.",
  ],
  goodToKnow: "Uses the WCAG 2.1 relative luminance formula locally.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="contrast-checker"
      title="Contrast Checker"
      description="Check text and background color contrast against WCAG AA and AAA readability rules."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "contrast-checker",
  name: "Contrast Checker",
  category: "design",
  description:
    "Check text and background color contrast against WCAG AA and AAA readability rules.",
  status: "ready",

  keywords: ["contrast", "wcag", "accessibility", "aa", "aaa", "color", "readability"],
  guide: GUIDE,
  component: Component,
};
