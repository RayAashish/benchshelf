import { describe, expect, it } from "vitest";
import { extractMarkdownLinks } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Markdown Link Extractor", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(extractMarkdownLinks("[Home](https://example.com)")).toBe("Home -> https://example.com");
    expect(() => extractMarkdownLinks("")).toThrow();
    expect(extractMarkdownLinks("[A](https://example.com) ".repeat(200)).split("\n")).toHaveLength(
      200
    );
  });
});
