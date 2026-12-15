import type { Tool } from "../../../core/types";
import { ExtraInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Update or wipe embedded metadata tags on audio and video files locally.",
  steps: [
    "Choose your audio or video file.",
    "Enter title, artist, album, or comment tags (or check Strip existing metadata).",
    "Click Update media tags and save your updated copy.",
  ],
  tips: [
    "Uses FFmpeg stream copy (-c copy) so audio and video quality remain untouched.",
    "Check Strip existing metadata to remove recorder app info before sharing.",
  ],
  goodToKnow: "Runs locally through the bundled FFmpeg sidecar.",
};

export function Component() {
  return (
    <ExtraInteractiveView
      toolId="media-metadata-editor"
      title="Media Metadata Editor"
      description="Edit or strip title, artist, album, and comment metadata on audio and video files via local FFmpeg."
    />
  );
}

export const tool: Tool = {
  id: "media-metadata-editor",
  name: "Media Metadata Editor",
  category: "media",
  description:
    "Edit or strip title, artist, album, and comment metadata on audio and video files via local FFmpeg.",
  status: "ready",
  accepts: [".mp3", ".mp4", ".m4a", ".mov", ".wav", ".mkv"],
  keywords: ["media metadata", "id3 tag", "mp3 tags", "video metadata", "strip audio tags"],
  guide: GUIDE,
  component: Component,
};
