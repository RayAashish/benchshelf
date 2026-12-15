import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

export function Component() {
  return (
    <FilesToolView
      toolId="exif-viewer"
      title="EXIF Viewer"
      description="Inspect hidden camera, software, and GPS location tags inside JPEG, PNG, and WebP photos."
      accepts={[".jpg", ".jpeg", ".png", ".webp"]}
    />
  );
}

export const tool: Tool = {
  id: "exif-viewer",
  name: "EXIF Viewer",
  category: "security",
  description:
    "Inspect hidden camera, software, and GPS location tags inside JPEG, PNG, and WebP photos.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["exif", "metadata", "gps", "camera", "privacy", "photo details"],
  guide: {
    whatItDoes: "Check whether a photo contains camera info or hidden GPS location coordinates.",
    steps: [
      "Drop or pick a JPEG, PNG, or WebP image.",
      "Click Analyze to list embedded EXIF, XMP, and text chunks.",
      "If GPS tags appear, use Remove EXIF Data before sharing online.",
    ],
    tips: [
      "Screenshots rarely carry GPS tags, while phone camera photos often do.",
      "Exporting a clean report saves a readable .txt audit.",
    ],
    goodToKnow:
      "Reads metadata headers directly in memory without altering or uploading your photo.",
  },
  component: Component,
};
