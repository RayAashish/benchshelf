import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { splitCidrSubnets } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Split CIDR"
      inputLabel="PARENT CIDR"
      exampleInput="10.0.0.0/24"
      paramFields={[
        { id: "prefix", label: "Target prefix (e.g. 26)", type: "number", defaultValue: 26 },
      ]}
      run={({ input, params }) => ({
        output: splitCidrSubnets(input, Number(params.prefix ?? 26)),
        summary: "Subnets generated",
      })}
    />
  );
}

export const tool: Tool = {
  id: "cidr-splitter",
  name: "Subnet Splitter",
  category: "developer",
  description: "Divide a parent IPv4 CIDR block cleanly into smaller fixed-size subnets.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["split cidr", "divide subnet", "subnetting calculator"],
  guide: {
    whatItDoes: "Splits a network block like /24 into smaller subnets like /26.",
    steps: ["Enter parent CIDR block.", "Choose new target prefix length.", "Click Split CIDR."],
    tips: ["Caps splits at 256 blocks cleanly to keep listings readable."],
    goodToKnow: "Bitwise exact local calculation.",
  },
  component: ToolView,
};
