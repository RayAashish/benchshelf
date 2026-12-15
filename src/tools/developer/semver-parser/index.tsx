import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { compareSemverAndSatisfies } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Parse SemVer"
      inputLabel="VERSION"
      exampleInput="v2.4.1-beta.2"
      run={({ input }) => {
        const res = compareSemverAndSatisfies(input, "");
        const p = res.parsed;
        return {
          output: `Major: ${p.major}\nMinor: ${p.minor}\nPatch: ${p.patch}\nPrerelease: ${p.prerelease || "(none)"}\nNext patch: ${res.bumpedPatch}\nNext minor: ${res.bumpedMinor}\nNext major: ${res.bumpedMajor}`,
          summary: `Parsed v${p.normalized}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "semver-parser",
  name: "SemVer Parser",
  category: "developer",
  description: "Parse a Semantic Version (major.minor.patch-prerelease) and inspect version bumps.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["semver parser", "version breakdown", "semantic version check"],
  guide: {
    whatItDoes:
      "Extracts major, minor, patch, and prerelease segments and shows next bump versions.",
    steps: ["Enter a version string like 1.4.2-rc.1.", "Click Parse SemVer."],
    tips: ["Leading 'v' prefixes like v2.1.0 are trimmed cleanly."],
    goodToKnow: "Follows SemVer 2.0.0 structure.",
  },
  component: ToolView,
};
