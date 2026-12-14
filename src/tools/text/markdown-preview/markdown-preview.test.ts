// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderSafeMarkdown, tool } from "./index";

describe("text/markdown-preview", () => {
  it("renders sample.md fixture into clean HTML", () => {
    expect(tool.id).toBe("markdown-preview");
    const md = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.md"), "utf8");
    const html = renderSafeMarkdown(md);
    expect(html).toContain("<h1>Toolbox Sample</h1>");
    expect(html).toContain("<strong>locally</strong>");
    expect(html).toContain("<li>Zero uploads</li>");
  });

  it("strips dangerous script tags and handles empty input", () => {
    expect(renderSafeMarkdown("")).toBe("");
    const safe = renderSafeMarkdown(
      '# Hi\n\n<script>alert("xss")</script><img src=x onerror=alert(1)>'
    );
    expect(safe).not.toContain("<script>");
    expect(safe).not.toContain("onerror");
  });
});
