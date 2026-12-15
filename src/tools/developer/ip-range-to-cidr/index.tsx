import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { ipRangeToCidrList } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert range to CIDR"
      inputLabel="START IP"
      exampleInput="192.168.1.0"
      paramFields={[{ id: "endIp", label: "End IP", type: "text", defaultValue: "192.168.1.255" }]}
      run={({ input, params }) => ({
        output: ipRangeToCidrList(input, String(params.endIp ?? input)),
        summary: "Calculated minimal CIDRs",
      })}
    />
  );
}

export const tool: Tool = {
  id: "ip-range-to-cidr",
  name: "IP Range to CIDR",
  category: "developer",
  description:
    "Convert a start-to-end IPv4 address range into minimal non-overlapping CIDR blocks.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["ip range to cidr", "minimal cidr aggregator", "ip start end cidr"],
  guide: {
    whatItDoes: "Computes the exact smallest list of CIDR blocks covering any IP range.",
    steps: ["Enter Start IPv4.", "Enter End IPv4.", "Click Compute CIDRs."],
    tips: ["Helpful for firewall allowlist rules."],
    goodToKnow: "Pure bitwise aggregation locally.",
  },
  component: ToolView,
};
