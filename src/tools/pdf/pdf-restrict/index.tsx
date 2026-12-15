import { useState } from "react";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [ownerPassword, setOwnerPassword] = useState("");
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowModify, setAllowModify] = useState(false);
  const [allowExtract, setAllowExtract] = useState(false);

  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="PERMISSIONS"
      buttonLabel="Apply permissions"
      outputSuffix="-restricted"
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text)]">
            Owner password (controls permission edits)
            <input
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="Set an owner password"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm">
            <label className="flex items-center gap-2 text-[var(--text)]">
              <input
                type="checkbox"
                checked={allowPrint}
                onChange={(e) => setAllowPrint(e.target.checked)}
              />
              Allow printing
            </label>
            <label className="flex items-center gap-2 text-[var(--text)]">
              <input
                type="checkbox"
                checked={allowModify}
                onChange={(e) => setAllowModify(e.target.checked)}
              />
              Allow editing & annotations
            </label>
            <label className="flex items-center gap-2 text-[var(--text)]">
              <input
                type="checkbox"
                checked={allowExtract}
                onChange={(e) => setAllowExtract(e.target.checked)}
              />
              Allow copying text & images
            </label>
          </div>
        </div>
      }
      transform={async (bytes) => {
        if (!ownerPassword.trim()) {
          throw new Error("Please enter an owner password to set PDF permissions.");
        }
        const out = await runPdfSecurityWithQpdf(bytes, {
          action: "restrict",
          ownerPassword,
          allowPrint,
          allowModify,
          allowExtract,
        });
        return {
          bytes: out,
          headline: "PDF permissions saved",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-restrict",
  name: "PDF Restrict",
  category: "pdf",
  description:
    "Disable copying, printing, or editing permissions on a PDF without locking viewing.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf restrict", "pdf permissions", "prevent copy pdf", "disable printing pdf"],
  guide: {
    whatItDoes:
      "Sets PDF owner-password permission flags locally so readers can open the document while copying, editing, or printing follow your toggles.",
    steps: [
      "Drop a PDF file.",
      "Set an owner password and pick which permissions to allow.",
      "Click Apply permissions and save.",
    ],
    tips: ["Leave copying unchecked when distributing read-only quotes or contracts."],
    goodToKnow:
      "Standard PDF viewers honor permission flags cleanly; determined users can always take screenshots of visible pages.",
  },
  component: View,
};

export default tool;
