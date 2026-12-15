import { useState } from "react";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView } from "../../../core/ui";

function View() {
  const [userPassword, setUserPassword] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");

  return (
    <PdfTransformView
      title={tool.name}
      description={tool.description}
      step2Label="SET PASSWORD"
      buttonLabel="Encrypt PDF with password"
      outputSuffix="-protected"
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text)]">
            Password required to open PDF
            <input
              type="password"
              value={userPassword}
              onChange={(e) => setUserPassword(e.target.value)}
              placeholder="Enter open password"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Owner password (optional, defaults to same)
            <input
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="Same as open password if blank"
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <p className="text-xs text-[var(--muted)]">
            Store your password safely — lost passwords cannot be recovered later.
          </p>
        </div>
      }
      transform={async (bytes) => {
        const out = await runPdfSecurityWithQpdf(bytes, {
          action: "protect",
          userPassword,
          ownerPassword: ownerPassword || userPassword,
        });
        return {
          bytes: out,
          headline: "PDF encrypted (AES-256)",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pdf-protect",
  name: "PDF Protect",
  category: "pdf",
  description: "Lock a PDF with AES-256 password encryption locally using bundled qpdf.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf protect", "encrypt pdf", "password lock pdf", "secure pdf"],
  guide: {
    whatItDoes:
      "Encrypts your PDF using industry-standard AES-256 protection via the locally bundled qpdf sidecar.",
    steps: [
      "Drop the PDF you want to lock.",
      "Type a password (and an optional separate owner password).",
      "Click Encrypt PDF with password and save the locked copy.",
    ],
    tips: ["Write down or store your password in a password manager before sharing the file."],
    goodToKnow:
      "Benchshelf has zero recovery keys or cloud access — a lost password cannot be recovered.",
  },
  component: View,
};

export default tool;
