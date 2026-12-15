import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { expandIpv6Address } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Expand IPv6"
      inputLabel="IPV6 ADDRESS"
      exampleInput="2001:db8::1"
      run={({ input }) => {
        const clean = input.trim().split("/")[0];
        const res = expandIpv6Address(clean);
        return {
          output: `Expanded: ${res.expanded}\nFirst group binary: ${res.binaryPrefix}`,
          summary: res.expanded,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "ipv6-calculator",
  name: "IPv6 Calculator",
  category: "developer",
  description: "Expand compressed IPv6 :: addresses into all 8 16-bit hex groups cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["ipv6 expander", "expand :: ipv6", "ipv6 calculator"],
  guide: {
    whatItDoes: "Expands shorthand :: notation into complete zero-padded 8-group IPv6 addresses.",
    steps: ["Enter an IPv6 address (with or without /prefix).", "Click Expand IPv6."],
    tips: ["Validates each hex group cleanly offline."],
    goodToKnow: "Shows 128-bit canonical expanded form.",
  },
  component: ToolView,
};
