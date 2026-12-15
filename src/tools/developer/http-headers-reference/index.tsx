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
          code: "Content-Type",
          label: "MIME payload type",
          detail: "e.g. application/json; charset=utf-8",
        },
        {
          code: "Cache-Control",
          label: "Caching directives",
          detail: "e.g. max-age=3600, no-store",
        },
        {
          code: "Authorization",
          label: "Credentials",
          detail: "e.g. Bearer <token>",
        },
        {
          code: "ETag",
          label: "Resource cache tag",
          detail: "Opaque version identifier for conditional GET",
        },
        {
          code: "Content-Security-Policy",
          label: "Browser script/origin guard",
          detail: "Restricts allowed script/connect/img sources",
        },
        {
          code: "Access-Control-Allow-Origin",
          label: "CORS header",
          detail: "Controls cross-origin browser reads",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "http-headers-reference",
  name: "HTTP Headers Reference",
  category: "developer",
  description: "Quick offline reference for caching, security, CORS, and content HTTP headers.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["http headers", "cors csp cache control reference"],
  guide: {
    whatItDoes: "Search common HTTP request and response headers without googling.",
    steps: ["Search by header name like Cache or CSP.", "Copy the exact header name cleanly."],
    tips: ["Covers Content-Type, Authorization, ETag, Cache-Control, and Content-Security-Policy."],
    goodToKnow: "Static offline guide only.",
  },
  component: ToolView,
};
