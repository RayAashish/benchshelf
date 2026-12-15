import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { parseGitHubUrl } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Parse GitHub URL"
      inputLabel="GITHUB LINK"
      exampleInput="https://github.com/RayAashish/benchshelf/blob/main/README.md"
      run={({ input }) => ({ output: parseGitHubUrl(input), summary: "Parsed GitHub link" })}
    />
  );
}

export const tool: Tool = {
  id: "github-url-parser",
  name: "GitHub URL Parser",
  category: "developer",
  description:
    "Extract owner, repository name, branch/tag ref, path, and SSH remote from a GitHub link.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["github url parser", "extract repo owner", "git clone url helper"],
  guide: {
    whatItDoes:
      "Parses any github.com repo, blob, tree, issue, or PR URL into structured git parts.",
    steps: ["Paste a GitHub repository or file link.", "Click Parse GitHub URL."],
    tips: ["Includes ready-to-paste SSH git clone format."],
    goodToKnow: "Parses strings locally with zero network lookups.",
  },
  component: ToolView,
};
