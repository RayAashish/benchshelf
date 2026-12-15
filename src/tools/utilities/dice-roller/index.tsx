import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Dice Roller & Coin Flip"} />;
}

export const tool: Tool = {
  id: "dice-roller",
  name: "Dice Roller & Coin Flip",
  category: "utilities",
  description: "Dice Roller & Coin Flip is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["dice-roller", "dice", "roller", "utilities", "dice roller & coin flip"],
  component: PlannedView,
};

export default tool;
