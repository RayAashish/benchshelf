import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { compareSemverAndSatisfies } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Check SemVer range"
      inputLabel="VERSION"
      exampleInput="1.5.2"
      paramFields={[
        {
          id: "range",
          label: "Range (^1.2.0, ~1.5.0, >=1.0.0)",
          type: "text",
          defaultValue: "^1.2.0",
        },
      ]}
      run={({ input, params }) => {
        const r = compareSemverAndSatisfies(input, String(params.range ?? ""));
        return {
          output: `Version ${r.parsed.normalized} ${r.satisfies ? "MATCHES" : "DOES NOT MATCH"} ${params.range}\nNext patch: ${r.bumpedPatch}\nNext minor: ${r.bumpedMinor}\nNext major: ${r.bumpedMajor}`,
          summary: r.satisfies ? `Matches ${params.range}` : `Does not match ${params.range}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "semver-calculator",
  name: "SemVer Calculator",
  category: "developer",
  description: "Check whether a package version matches caret (^) or tilde (~) SemVer ranges.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["semver range checker", "npm caret tilde check", "version calculator"],
  guide: {
    whatItDoes: "Evaluates ^, ~, >=, and exact SemVer constraints offline cleanly.",
    steps: [
      "Enter candidate version (e.g. 1.5.2).",
      "Enter constraint range (e.g. ^1.2.0).",
      "Click Check version.",
    ],
    tips: ["^1.2.0 matches anything >=1.2.0 and <2.0.0."],
    goodToKnow: "Computes exact next major/minor/patch targets alongside.",
  },
  component: ToolView,
};
