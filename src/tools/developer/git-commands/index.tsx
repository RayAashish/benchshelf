import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="table"
      rows={[
        {
          code: "git status -s",
          label: "Short status",
          detail: "See changed and untracked files cleanly",
        },
        {
          code: "git switch -c <branch>",
          label: "New branch",
          detail: "Create and switch to a new branch",
        },
        {
          code: "git stash push -u",
          label: "Stash changes",
          detail: "Save tracked & untracked WIP cleanly",
        },
        {
          code: "git reset --soft HEAD~1",
          label: "Undo last commit",
          detail: "Keep working changes staged cleanly",
        },
        {
          code: "git commit --amend",
          label: "Fix last commit",
          detail: "Update message or add missed files",
        },
        {
          code: "git log --oneline -n 15",
          label: "Compact history",
          detail: "View recent commit hashes & subjects",
        },
        {
          code: 'git tag -a v1.0.0 -m ""',
          label: "Annotated tag",
          detail: "Create signed/annotated release tag",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "git-commands",
  name: "Git Command Reference",
  category: "developer",
  description: "Look up safe everyday git branch, undo, stash, rebase, and diff commands offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["git cheat sheet", "undo commit command", "git commands reference"],
  guide: {
    whatItDoes: "Searchable list of everyday git commands with plain-language descriptions.",
    steps: ["Type a keyword like undo, stash, or tag.", "Copy the exact git command."],
    tips: ["git reset --soft HEAD~1 undoes your last commit without losing edits."],
    goodToKnow: "Offline reference; never modifies your git folders.",
  },
  component: ToolView,
};
