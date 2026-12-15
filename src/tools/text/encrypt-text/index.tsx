import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { encryptTextAesGcm } from "../../../core/engines/securityEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      noticeText="Important: Store your password safely. Benchshelf works 100% offline with zero servers or recovery keys — a lost password cannot be recovered."
      actionLabel="Encrypt text (AES-256-GCM)"
      inputLabel="PLAIN TEXT TO ENCRYPT"
      exampleInput="Private backup codes: A1B2-C3D4"
      accept={tool.accepts ?? []}
      outputExt="txt"
      paramFields={[
        { id: "password", label: "Encryption password", type: "password", defaultValue: "" },
      ]}
      run={async ({ input, params }) => {
        const out = await encryptTextAesGcm(input, String(params.password ?? ""));
        return {
          output: out,
          summary: "Encrypted with AES-256-GCM",
          detail: "Zero servers — keep your password safe",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "encrypt-text",
  name: "Encrypt Text",
  category: "text",
  description: "Encrypt sensitive notes with AES-256-GCM and PBKDF2-SHA256 locally.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["encrypt text", "aes 256 gcm text", "password lock note", "secret message"],
  guide: {
    whatItDoes:
      "Derives a 256-bit key via PBKDF2-SHA256 (310k rounds) and encrypts text using AES-256-GCM.",
    steps: [
      "Enter or load the note to lock.",
      "Enter a strong encryption password.",
      "Click Encrypt text and store the BSF1 output + password safely.",
    ],
    tips: ["Each encryption generates a fresh random 128-bit salt and 96-bit IV."],
    goodToKnow:
      "Because nothing is stored or uploaded anywhere, a lost password can never be recovered.",
  },
  component: ToolView,
};
