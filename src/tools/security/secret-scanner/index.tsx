import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Check snippets, logs, or .env drafts for accidentally pasted keys before sharing.",
  steps: [
    "Paste code, logs, or config text.",
    "Click Run locally.",
    "Inspect highlighted line numbers without sending text anywhere.",
  ],
  tips: [
    "Looks for AWS, GitHub, Slack, PEM private keys, and inline secret assignments.",
    "Also use Text Redactor to mask phone numbers and emails cleanly.",
  ],
  goodToKnow: "Zero network calls — scanning never uploads or saves your secrets.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="secret-scanner"
      title="Secret Leak Scanner"
      description="Scan config files, code diffs, or logs locally for accidental API keys, tokens, or PEM keys."
    />
  );
}

export const tool: Tool = {
  id: "secret-scanner",
  name: "Secret Leak Scanner",
  category: "security",
  description:
    "Scan config files, code diffs, or logs locally for accidental API keys, tokens, or PEM keys.",
  status: "ready",
  accepts: [".env", ".txt", ".json", ".yaml", ".js", ".ts"],
  keywords: ["secret scanner", "leak check", "api key scan", "pem", "security audit"],
  guide: GUIDE,
  component: Component,
};
