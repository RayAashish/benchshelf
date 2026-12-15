import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="keyboard"
    />
  );
}

export const tool: Tool = {
  id: "keyboard-tester",
  name: "Keyboard Inspector",
  category: "developer",
  description:
    "Test physical laptop or external keyboard keys and inspect JS KeyboardEvent key/code values.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["keyboard tester", "check stuck keys", "key event code inspector"],
  guide: {
    whatItDoes:
      "Listens locally for keydown events and displays key, code, location, and active modifiers.",
    steps: [
      "Press any key on your keyboard.",
      "Verify e.key, e.code, and Shift/Cmd/Ctrl flags match.",
    ],
    tips: ["Useful for checking external mechanical switches or macOS modifier mappings."],
    goodToKnow: "Keystrokes are never saved or transmitted.",
  },
  component: ToolView,
};
