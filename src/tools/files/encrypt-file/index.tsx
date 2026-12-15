import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Encrypt any document, photo, or archive into a .benchshelf-enc file locally.",
  steps: [
    "Choose the file to encrypt.",
    "Enter and confirm a strong password.",
    "Click Encrypt file and save the locked file.",
  ],
  tips: [
    "Write your password in a password manager — there is zero backdoor recovery.",
    "Use Decrypt File to open .benchshelf-enc files later.",
  ],
  goodToKnow:
    "Uses PBKDF2-SHA256 (310,000 iterations) + AES-256-GCM via Web Crypto API. Original file is untouched.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="encrypt-file"
      title="Encrypt File"
      description="Lock any file with strong AES-256-GCM encryption and a password on your computer."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "encrypt-file",
  name: "Encrypt File",
  category: "files",
  description: "Lock any file with strong AES-256-GCM encryption and a password on your computer.",
  status: "ready",

  keywords: ["encrypt file", "aes-256-gcm", "lock file", "password protect file", "security"],
  guide: GUIDE,
  component: Component,
};
