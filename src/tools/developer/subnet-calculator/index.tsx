import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { calculateSubnet } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate subnet"
      inputLabel="CIDR BLOCK"
      exampleInput="192.168.10.0/24"
      run={({ input }) => ({ output: calculateSubnet(input), summary: "Calculated IPv4 subnet" })}
    />
  );
}

export const tool: Tool = {
  id: "subnet-calculator",
  name: "Subnet / CIDR Calculator",
  category: "developer",
  description:
    "Calculate CIDR network address, subnet mask, broadcast address, and usable host range.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["subnet calculator", "cidr range", "ip mask hosts"],
  guide: {
    whatItDoes: "Computes IPv4 CIDR block boundaries, masks, and usable IP addresses offline.",
    steps: ["Enter CIDR notation such as 10.0.4.0/22.", "Click Calculate subnet."],
    tips: ["Supports /0 through /32 prefixes accurately."],
    goodToKnow: "Pure bitwise calculation with zero network access.",
  },
  component: ToolView,
};
