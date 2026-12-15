import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Pick a fair random winner or decision from any list of options.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="random-picker"
      title="Random Picker"
      description="Pick a fair random winner or decision from any list of options."
    />
  );
}

export const tool: Tool = {
  id: "random-picker",
  name: "Random Picker",
  category: "utilities",
  description: "Pick a fair random winner or decision from any list of options.",
  status: "ready",

  keywords: ["random picker", "wheel", "choose randomly", "raffle"],
  guide: GUIDE,
  component: Component,
};
