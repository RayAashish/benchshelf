import { describe, expect, it } from "vitest";
import { formatMarkdown } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Markdown Formatter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatMarkdown("#Hi\n\n\nText")).toBe("# Hi\n\nText");
    expect(() => formatMarkdown("")).toThrow();
    expect(formatMarkdown("#H\n".repeat(400))).toContain("# H");
  });
});
