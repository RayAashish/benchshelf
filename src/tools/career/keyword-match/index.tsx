import type { Tool } from "../../../core/types";
import { KeywordMatchView } from "../../../core/ui";

export function Component() {
  return (
    <KeywordMatchView
      toolId="keyword-match"
      title="Job Keyword Matcher"
      description="Compare your resume against a job description to spot matched and missing keywords."
    />
  );
}

export const tool: Tool = {
  id: "keyword-match",
  name: "Job Keyword Matcher",
  category: "career",
  description:
    "Compare your resume against a job description to spot matched and missing keywords.",
  status: "ready",
  keywords: ["ats", "keyword match", "resume", "job description", "skills", "career"],
  guide: {
    whatItDoes:
      "Check how well your resume covers key terms from a job posting completely offline.",
    steps: [
      "Paste or load your resume text.",
      "Paste the job description.",
      "Click Compare keywords to see your match score and missing terms.",
    ],
    tips: [
      "Only add missing terms that genuinely reflect your real experience.",
      "Click Try an example to test how terms are scored.",
    ],
    goodToKnow: "Comparison uses local tokenization; nothing is sent to external recruiting APIs.",
  },
  component: Component,
};
