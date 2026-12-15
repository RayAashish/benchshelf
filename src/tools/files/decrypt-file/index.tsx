import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Restore a previously encrypted .benchshelf-enc file back to its original contents.",
  steps: [
    "Choose your .benchshelf-enc file.",
    "Enter the password used during encryption.",
    "Click Decrypt file and save the restored file.",
  ],
  tips: [
    "If decryption fails, double-check caps lock and extra spaces in the password.",
    "No password guessing is attempted.",
  ],
  goodToKnow: "Decryption occurs strictly in local RAM on your computer.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="decrypt-file"
      title="Decrypt File"
      description="Unlock a .benchshelf-enc file locally using the password you encrypted it with."
      accepts={[".benchshelf-enc"]}
    />
  );
}

export const tool: Tool = {
  id: "decrypt-file",
  name: "Decrypt File",
  category: "files",
  description: "Unlock a .benchshelf-enc file locally using the password you encrypted it with.",
  status: "ready",
  accepts: [".benchshelf-enc"],
  keywords: ["decrypt file", "unlock file", "aes-256-gcm", "open encrypted file"],
  guide: GUIDE,
  component: Component,
};
