import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate sha256, sha384, and sha512 integrity hashes for JS or CSS files.",
  steps: [
    "Paste asset text (or save hashes after checking file contents).",
    "Click Run locally.",
    "Copy the SHA-384 value or ready <script> tag.",
  ],
  tips: [
    "SHA-384 is standard for Subresource Integrity headers.",
    "Computes hashes locally via Web Crypto SubtleCrypto.",
  ],
  goodToKnow: "Runs strictly offline.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="sri-hash-generator"
      title="SRI Integrity Hash Generator"
      description="Compute Subresource Integrity (sha256/sha384/sha512) Base64 attributes offline."
    />
  );
}

export const tool: Tool = {
  id: "sri-hash-generator",
  name: "SRI Integrity Hash Generator",
  category: "security",
  description: "Compute Subresource Integrity (sha256/sha384/sha512) Base64 attributes offline.",
  status: "ready",
  accepts: [".js", ".css"],
  keywords: ["sri", "subresource integrity", "sha384", "script integrity", "security"],
  guide: GUIDE,
  component: Component,
};
