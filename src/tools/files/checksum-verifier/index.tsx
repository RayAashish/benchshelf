import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Confirm whether a local file matches a published SHA-256, SHA-384, SHA-512, or SHA-1 checksum.",
  steps: [
    "Choose or drop the downloaded file.",
    "Paste the expected checksum string from the publisher.",
    "Click Run locally to verify an exact match or mismatch.",
  ],
  tips: [
    "Digest length is auto-detected (64 hex chars = SHA-256).",
    "Never run an installer if a trusted publisher's checksum fails to match.",
  ],
  goodToKnow: "Hashes are computed strictly locally using Web Crypto.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="checksum-verifier"
      title="File Checksum Verifier"
      description="Compare a downloaded file against a pasted SHA-256, SHA-384, SHA-512, or SHA-1 checksum offline."
    />
  );
}

export const tool: Tool = {
  id: "checksum-verifier",
  name: "File Checksum Verifier",
  category: "files",
  description:
    "Compare a downloaded file against a pasted SHA-256, SHA-384, SHA-512, or SHA-1 checksum offline.",
  status: "ready",

  keywords: ["checksum verifier", "sha256 verify", "hash match", "verify download"],
  guide: GUIDE,
  component: Component,
};
