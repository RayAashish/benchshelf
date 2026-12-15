import type { Tool } from "../../../core/types";
import { CoverLetterView } from "../../../core/ui";

export function Component() {
  return (
    <CoverLetterView
      toolId="cover-letter"
      title="Cover Letter Layout"
      description="Write a clean cover letter locally with live formatting and PDF export."
    />
  );
}

export const tool: Tool = {
  id: "cover-letter",
  name: "Cover Letter Layout",
  category: "career",
  description: "Write a clean cover letter locally with live formatting and PDF export.",
  status: "ready",
  keywords: ["cover letter", "job application", "resume", "pdf", "career", "writing"],
  guide: {
    whatItDoes: "Format a clean, readable cover letter and save it directly to PDF offline.",
    steps: [
      "Fill in your contact info, recipient, and role title.",
      "Write or customize the three concise paragraphs.",
      "Copy the text or click Build clean PDF to save.",
    ],
    tips: [
      "Click Try an example to inspect a balanced structure.",
      "Keep each paragraph to 3–4 short lines for quick skimming.",
    ],
    goodToKnow: "Your cover letter never leaves your computer — zero AI servers or uploads.",
  },
  component: Component,
};
