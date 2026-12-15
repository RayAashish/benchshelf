import { useState } from "react";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [password, setPassword] = useState("");

  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="CURRENT PASSWORD"
      buttonLabel="Unlock PDF"
      outputSuffix="-unlocked"
      controls={
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[var(--text)]">
            Enter the document's password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Document password"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <p className="text-xs text-[var(--muted)]">
            Removes password protection cleanly once you verify the known password.
          </p>
        </div>
      }
      transform={async (bytes) => {
        const out = await runPdfSecurityWithQpdf(bytes, {
          action: "unlock",
          password,
        });
        return {
          bytes: out,
          headline: "Password lock removed",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-unlock",
  name: "Unlock PDF",
  category: "pdf",
  description: "Save an unencrypted copy of a password-protected PDF once you enter its password.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["unlock pdf", "remove pdf password", "decrypt pdf"],
  guide: {
    whatItDoes:
      "Uses your known password with the local qpdf engine to write a clean unlocked copy you no longer have to type a password for.",
    steps: [
      "Drop your password-protected PDF.",
      "Type the PDF's current password.",
      "Click Unlock PDF and save the decrypted copy.",
    ],
    tips: [
      "Helpful for bank statements or payslips before archiving them in your encrypted folder.",
    ],
    goodToKnow:
      "You must provide the valid password; Benchshelf never guesses or bypasses unknown passwords.",
  },
  component: View,
};

export default tool;
