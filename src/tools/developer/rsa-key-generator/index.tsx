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
      actionLabel="Generate RSA-2048 key pair"
      inputLabel="RSA SETTINGS"
      outputExt="pem"
      run={async () => {
        const kp = await generateAsymmetricKeyPair("rsa-2048");
        return {
          output: `${kp.publicKey}\n\n${kp.privateKey}`,
          summary: "Generated RSA-2048 PEM keys",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "rsa-key-generator",
  name: "RSA Key Generator",
  category: "developer",
  description: "Create 2048-bit RSA public and private keys in standard PEM format offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["rsa key pair", "2048 bit pem", "rsa public key"],
  guide: {
    whatItDoes: "Generates 2048-bit RSA keys via WebCrypto RSASSA-PKCS1-v1_5.",
    steps: ["Click Generate RSA-2048 keys.", "Copy or save the PEM blocks."],
    tips: ["Keep BEGIN PRIVATE KEY strictly private."],
    goodToKnow: "May take ~200-500ms while generating 2048-bit primes locally.",
  },
  component: ToolView,
};
