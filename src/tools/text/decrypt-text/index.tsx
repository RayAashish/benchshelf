import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { decryptTextAesGcm } from "../../../core/engines/securityEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      noticeText="Decryption requires the exact original password. A lost password cannot be bypassed or recovered."
      actionLabel="Decrypt text"
      inputLabel="ENCRYPTED PAYLOAD (BSF1:...)"
      accept={tool.accepts ?? []}
      paramFields={[{ id: "password", label: "Password", type: "password", defaultValue: "" }]}
      run={async ({ input, params }) => {
        const out = await decryptTextAesGcm(input, String(params.password ?? ""));
        return { output: out, summary: "Decrypted text verified cleanly" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "decrypt-text",
  name: "Decrypt Text",
  category: "text",
  description: "Decrypt BSF1 AES-256-GCM text encrypted with Benchshelf using your password.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["decrypt text", "unlock aes message", "decode encrypted note"],
  guide: {
    whatItDoes: "Authenticates and decrypts BSF1 text envelopes created with Encrypt Text.",
    steps: [
      "Paste the BSF1:... encrypted payload.",
      "Enter the exact password.",
      "Click Decrypt text.",
    ],
    tips: ["If decryption fails, check for extra spaces or missing prefix characters."],
    goodToKnow:
      "Uses authenticated AES-256-GCM so wrong passwords or altered text fail loudly instead of garbling output.",
  },
  component: ToolView,
};
