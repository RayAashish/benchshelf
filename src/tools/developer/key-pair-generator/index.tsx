import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateAsymmetricKeyPair } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate key pair"
      inputLabel="ALGORITHM"
      defaultPreset="ecdsa-p256"
      presets={[
        { value: "ecdsa-p256", label: "ECDSA P-256" },
        { value: "rsa-2048", label: "RSA-2048" },
      ]}
      run={async ({ preset }) => {
        const kp = await generateAsymmetricKeyPair(
          preset === "rsa-2048" ? "rsa-2048" : "ecdsa-p256"
        );
        return {
          output: `${kp.publicKey}\n\n${kp.privateKey}`,
          summary: `Generated ${preset} PEM keys`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "key-pair-generator",
  name: "Key Pair Generator",
  category: "developer",
  description: "Generate local ECDSA P-256 or RSA-2048 PEM public and private key pairs.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["keygen", "ecdsa p256 pem", "public private key generator"],
  guide: {
    whatItDoes: "Generates standard PKCS#8 private and SPKI public PEM keys via WebCrypto.",
    steps: ["Select ECDSA P-256 or RSA-2048.", "Click Generate key pair."],
    tips: ["ECDSA P-256 generates almost instantaneously with compact keys."],
    goodToKnow: "Keys never touch disk unless you save them.",
  },
  component: ToolView,
};
