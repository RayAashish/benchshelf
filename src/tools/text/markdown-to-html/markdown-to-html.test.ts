import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { markdownToCleanHtml } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Markdown to HTML", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const md = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.md"), "utf8");
    const out = markdownToCleanHtml(md);
    expect(out.html).toContain("<h");
    expect(() => markdownToCleanHtml("")).toThrow();
    expect(markdownToCleanHtml("# Title\n".repeat(200)).html).toContain("<h1>");
  });
});
