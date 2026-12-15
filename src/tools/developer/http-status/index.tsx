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
          code: "200",
          label: "OK",
          detail: "Request succeeded cleanly.",
        },
        {
          code: "201",
          label: "Created",
          detail: "Resource created after POST/PUT.",
        },
        {
          code: "204",
          label: "No Content",
          detail: "Succeeded with empty response body.",
        },
        {
          code: "301",
          label: "Moved Permanently",
          detail: "Permanent redirect to new URL.",
        },
        {
          code: "304",
          label: "Not Modified",
          detail: "Cached client copy is still fresh.",
        },
        {
          code: "400",
          label: "Bad Request",
          detail: "Malformed JSON, parameters, or syntax.",
        },
        {
          code: "401",
          label: "Unauthorized",
          detail: "Missing or invalid authentication credentials.",
        },
        {
          code: "403",
          label: "Forbidden",
          detail: "Authenticated but lacks permission.",
        },
        {
          code: "404",
          label: "Not Found",
          detail: "Requested resource does not exist.",
        },
        {
          code: "429",
          label: "Too Many Requests",
          detail: "Rate limit exceeded.",
        },
        {
          code: "500",
          label: "Internal Server Error",
          detail: "Unexpected unhandled server exception.",
        },
        {
          code: "502",
          label: "Bad Gateway",
          detail: "Upstream proxy received invalid response.",
        },
        {
          code: "503",
          label: "Service Unavailable",
          detail: "Server overloaded or in maintenance.",
        },
      ]}
    />
  );
}

export const tool: Tool = {
  id: "http-status",
  name: "HTTP Status Codes",
  category: "developer",
  description: "Look up HTTP status codes (200, 301, 404, 429, 503) and meanings quickly offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["http status codes", "404 429 502", "rest response reference"],
  guide: {
    whatItDoes: "Searchable cheat sheet for common 2xx, 3xx, 4xx, and 5xx HTTP status codes.",
    steps: ["Filter by code like 429 or keyword like redirect.", "Copy status codes quickly."],
    tips: ["4xx signals client request errors; 5xx signals upstream server issues."],
    goodToKnow: "Offline reference table cleanly built inside Benchshelf.",
  },
  component: ToolView,
};
