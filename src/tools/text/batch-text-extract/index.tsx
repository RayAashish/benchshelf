import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Extract and concatenate readable text from many local text or HTML files at once.",
  steps: [
    "Drop multiple files into step 1.",
    "Click Run locally to extract text labeled by filename.",
    "Copy or save the combined output.",
  ],
  tips: [
    "HTML files automatically strip <script>, <style>, and tags cleanly.",
    "Great for combining exported notes or logs.",
  ],
  goodToKnow: "All file reading happens locally inside the app.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="batch-text-extract"
      title="Batch Text Extractor"
      description="Combine plain text and strip HTML markup across many dropped files into one document."
    />
  );
}

export const tool: Tool = {
  id: "batch-text-extract",
  name: "Batch Text Extractor",
  category: "text",
  description:
    "Combine plain text and strip HTML markup across many dropped files into one document.",
  status: "ready",
  accepts: [".txt", ".md", ".csv", ".json", ".html", ".xml"],
  keywords: ["batch extract text", "combine text files", "merge logs", "strip html batch"],
  guide: GUIDE,
  component: Component,
};
