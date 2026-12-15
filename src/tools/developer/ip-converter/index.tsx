import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { intToIpv4, ipv4ToInt } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert IPv4"
      inputLabel="IPV4 ADDRESS"
      exampleInput="192.168.1.10"
      run={({ input }) => {
        const n = ipv4ToInt(input);
        const octets = input
          .trim()
          .split(".")
          .map((x) => Number(x).toString(2).padStart(8, "0"))
          .join(".");
        return {
          output: `Dotted: ${intToIpv4(n)}\n32-bit Decimal: ${n}\nHex: 0x${n.toString(16).toUpperCase().padStart(8, "0")}\nBinary: ${octets}`,
          summary: `Decimal ${n}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "ip-converter",
  name: "IP Address Converter",
  category: "developer",
  description:
    "Convert IPv4 addresses between dotted notation, unsigned 32-bit integers, binary, and hex.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["ip converter", "ipv4 to int", "ip binary hex"],
  guide: {
    whatItDoes: "Converts dotted IPv4 addresses into decimal integers, binary octets, and hex.",
    steps: ["Enter an IPv4 address like 192.168.1.10.", "Click Convert IP."],
    tips: ["Validates 0-255 octet bounds cleanly."],
    goodToKnow: "Offline integer math — zero network probes.",
  },
  component: ToolView,
};
