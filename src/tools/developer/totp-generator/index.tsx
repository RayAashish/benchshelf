import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="totp"
    />
  );
}

export const tool: Tool = {
  id: "totp-generator",
  name: "2FA Code Generator (TOTP)",
  category: "developer",
  description:
    "Generate live 30-second RFC 6238 2FA authenticator codes from any Base32 secret offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["2fa code", "totp generator", "authenticator offline"],
  guide: {
    whatItDoes: "Computes 6-digit HMAC-SHA1 TOTP codes strictly locally using WebCrypto.",
    steps: ["Paste your Base32 TOTP secret key.", "Copy the 6-digit code before the timer resets."],
    tips: ["Never share TOTP seeds online; Benchshelf keeps them strictly in memory."],
    goodToKnow: "Standard 30-second RFC 6238 SHA-1 step.",
  },
  component: ToolView,
};
