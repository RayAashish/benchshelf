import { useState } from "react";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newOwnerPassword, setNewOwnerPassword] = useState("");

  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="UPDATE PASSWORD"
      buttonLabel="Change password"
      outputSuffix="-rekeyed"
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text)]">
            Current password (leave blank if unencrypted)
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            New open password
            <input
              type="password"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="Enter new password"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            New owner password (optional)
            <input
              type="password"
              value={newOwnerPassword}
              onChange={(e) => setNewOwnerPassword(e.target.value)}
              placeholder="Defaults to new open password"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
        </div>
      }
      transform={async (bytes) => {
        if (!newUserPassword && !newOwnerPassword) {
          throw new Error("Please enter the new password you want to set.");
        }
        const out = await runPdfSecurityWithQpdf(bytes, {
          action: "change-password",
          currentPassword,
          newUserPassword,
          newOwnerPassword: newOwnerPassword || newUserPassword,
        });
        return {
          bytes: out,
          headline: "PDF password updated",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-change-password",
  name: "PDF Change Password",
  category: "pdf",
  description: "Replace the existing password on a protected PDF with a new AES-256 password.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf change password", "update pdf password", "rekey pdf"],
  guide: {
    whatItDoes:
      "Unlocks your PDF locally using its current password and re-encrypts it cleanly under your new password in one step.",
    steps: [
      "Drop the protected PDF.",
      "Type the current password and your new replacement password.",
      "Click Change password and save the updated copy.",
    ],
    tips: [
      "Rotating shared team PDF passwords takes seconds locally without re-exporting from source apps.",
    ],
    goodToKnow: "Keep your new password saved safely; lost passwords cannot be recovered.",
  },
  component: View,
};

export default tool;
