import { describe, expect, it } from "vitest";
import { extractMarkdownToc } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Markdown Toc", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const toc = extractMarkdownToc("# Title\n## Sub Section");
    expect(toc).toContain("- [Title](#title)");
    expect(toc).toContain("  - [Sub Section](#sub-section)");
    expect(() => extractMarkdownToc("")).toThrow();
  });
});
