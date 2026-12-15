import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { ResultBar, StepLabel, TextFileInputField, ToolLayout } from "../../../core/ui";

export function renderSafeMarkdown(markdown: string): string {
  const rawHtml = marked.parse(markdown, { async: false, gfm: true, breaks: true });
  return DOMPurify.sanitize(rawHtml, {
    FORBID_TAGS: ["script", "iframe", "object", "embed", "style", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "style"],
  });
}

function MarkdownPreviewView() {
  const [markdown, setMarkdown] = useState(
    "# Notes\n\nWrite **Markdown** here and see a clean preview immediately.\n\n- Works 100% offline\n- Export as HTML anytime"
  );
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => renderSafeMarkdown(markdown), [markdown]);

  return (
    <ToolLayout title={tool.name} description={tool.description} wide>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <StepLabel step={1} label="MARKDOWN" />
            <TextFileInputField
              id="markdown-input"
              value={markdown}
              onChange={(text) => {
                setCopied(false);
                setMarkdown(text);
              }}
              accept={tool.accepts}
              rows={12}
              monospace
              placeholder="# Hello world"

              exampleText={
                "# Benchshelf Notes\n\n- **100% local**\n- Zero uploads\n\n`Everything works offline`"
              }
            />
          </div>

          <div>
            <StepLabel step={2} label="PREVIEW" />
            <div
              aria-label="Rendered Markdown preview"
              className="min-h-[296px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm leading-relaxed text-[var(--text)] [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--border)] [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-[var(--surface-subtle)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>

        <ResultBar
          headline="Preview updated locally"
          detail={`${markdown.length.toLocaleString()} characters`}
          actionLabel="Save .html"
          onAction={() =>
            void saveOutputFile(
              `<!doctype html><html><meta charset="utf-8"><body>${html}</body></html>`,
              "document.html",
              "text/html"
            )
          }
          secondaryActionLabel={copied ? "Copied HTML" : "Copy HTML"}
          onSecondaryAction={() => {
            void navigator.clipboard?.writeText(html);
            setCopied(true);
          }}
        />
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "markdown-preview",
  name: "Markdown Preview",
  category: "text",
  description: "Write or drop Markdown files and inspect sanitized HTML output offline.",
  status: "ready",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown", "md", "preview", "html", "render", "notes"],
  guide: {
    whatItDoes:
      "Previews Markdown headings, lists, links, tables, and code locally and exports sanitized HTML.",
    steps: [
      "Write or paste Markdown (or load a .md file) in step 1.",
      "Read the clean formatted preview beside/below.",
      "Copy HTML or save an HTML file.",
    ],
    tips: ["Handy for drafting GitHub README files offline before pushing."],
    goodToKnow: "Outputs are cleaned with DOMPurify locally.",
  },

  component: MarkdownPreviewView,
};

export default tool;
