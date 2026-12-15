import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="table"
      rows={[
        {
          code: "application/json",
          label: ".json",
          detail: "JSON data document",
        },
        {
          code: "application/pdf",
          label: ".pdf",
          detail: "Portable Document Format",
        },
        {
          code: "text/csv",
          label: ".csv",
          detail: "Comma-separated tabular text",
        },
        {
          code: "image/png",
          label: ".png",
          detail: "PNG lossless image",
        },
        {
          code: "image/jpeg",
          label: ".jpg / .jpeg",
          detail: "JPEG photo image",
        },
        {
          code: "image/webp",
          label: ".webp",
          detail: "WebP modern image",
        },
        {
          code: "image/svg+xml",
          label: ".svg",
          detail: "Scalable Vector Graphics XML",
        },
        {
          code: "video/mp4",
          label: ".mp4",
          detail: "MPEG-4 video container",
        },
        {
          code: "audio/mpeg",
          label: ".mp3",
          detail: "MP3 audio stream",
        },
        {
          code: "application/zip",
          label: ".zip",
          detail: "ZIP compressed archive",
        },
        {
          code: "font/woff2",
          label: ".woff2",
          detail: "Web Open Font Format 2",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "mime-lookup",
  name: "MIME Type Lookup",
  category: "developer",
  description: "Look up standard MIME Content-Type values for file extensions offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["mime types", "file extension content-type", "application/json"],
  guide: {
    whatItDoes:
      "Quickly find exact Content-Type strings for documents, images, audio, video, and archives.",
    steps: ["Filter by extension like .webp or .woff2.", "Copy the Content-Type header value."],
    tips: ["Helps configure S3 headers, NGINX, or HTTP API responses."],
    goodToKnow: "Standard IANA media types.",
  },
  component: ToolView,
};
