import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Amount in Words (Cheque Writer)"} />;
}

export const tool: Tool = {
  id: "amount-in-words",
  name: "Amount in Words (Cheque Writer)",
  category: "utilities",
  description: "Amount in Words (Cheque Writer) is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "amount-in-words",
    "amount",
    "in",
    "words",
    "utilities",
    "amount in words (cheque writer)",
  ],
  component: PlannedView,
};

export default tool;
