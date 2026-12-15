import { describe, expect, it } from "vitest";
import { markdownToCleanHtml } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Markdown Editor", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(markdownToCleanHtml("## Hello\n*item*").html).toContain("<h2>");
    expect(() => markdownToCleanHtml("")).toThrow();
    expect(markdownToCleanHtml("# H\n".repeat(150)).html.length).toBeGreaterThan(500);
  });
});
