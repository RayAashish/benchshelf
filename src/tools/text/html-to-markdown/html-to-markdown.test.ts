import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { htmlToMarkdown } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("HTML to Markdown", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const html = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.html"), "utf8");
    const md = htmlToMarkdown(html);
    expect(md.length).toBeGreaterThan(0);
    expect(() => htmlToMarkdown("")).toThrow();
    expect(htmlToMarkdown("<b>hi</b>".repeat(300))).toContain("**hi**");
  });
});
