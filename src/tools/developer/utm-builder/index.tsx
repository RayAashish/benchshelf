import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildUtmUrl } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build UTM link"
      inputLabel="DESTINATION URL"
      exampleInput="https://example.com/download"
      paramFields={[
        { id: "source", label: "utm_source", type: "text", defaultValue: "newsletter" },
        { id: "medium", label: "utm_medium", type: "text", defaultValue: "email" },
        { id: "campaign", label: "utm_campaign", type: "text", defaultValue: "spring_launch" },
      ]}
      run={({ input, params }) => ({
        output: buildUtmUrl(input, {
          source: String(params.source ?? ""),
          medium: String(params.medium ?? ""),
          campaign: String(params.campaign ?? ""),
        }),
        summary: "Built tagged UTM URL",
      })}
    />
  );
}

export const tool: Tool = {
  id: "utm-builder",
  name: "UTM Link Builder",
  category: "developer",
  description: "Append properly encoded UTM source, medium, and campaign parameters to a link.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["utm builder", "campaign link generator", "tracking url maker"],
  guide: {
    whatItDoes: "Builds a properly URL-encoded destination link with utm_* campaign tags.",
    steps: [
      "Enter your base destination URL.",
      "Fill source, medium, and campaign names.",
      "Click Build UTM URL.",
    ],
    tips: ["Keep UTM values lowercase with hyphens or underscores."],
    goodToKnow: "Builds strings purely offline.",
  },
  component: ToolView,
};
