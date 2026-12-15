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
      actionLabel="Generate SSH key pair"
      inputLabel="SSH KEYGEN"
      run={async () => {
        const kp = await generateAsymmetricKeyPair("ssh-rsa-2048");
        return {
          output: `Public key:\n${kp.publicKey}\n\nPrivate key:\n${kp.privateKey}`,
          summary: "Generated OpenSSH RSA pair",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "ssh-key-generator",
  name: "SSH Key Generator",
  category: "developer",
  description: "Generate local OpenSSH ssh-rsa public keys and matching PEM private keys.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["ssh keygen", "openssh key generator", "ssh-rsa public key"],
  guide: {
    whatItDoes:
      "Generates a 2048-bit RSA keypair and serializes the RFC 4253 ssh-rsa public string.",
    steps: [
      "Click Generate SSH keys.",
      "Add the ssh-rsa line to authorized_keys; store private key securely.",
    ],
    tips: ["Private key never leaves this device."],
    goodToKnow: "PKCS#8 PEM private key is directly usable with ssh-keygen / OpenSSH clients.",
  },
  component: ToolView,
};
