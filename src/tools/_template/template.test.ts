import { describe, expect, it } from "vitest";
import { runTemplateTool, tool } from "./index";

describe("tool contract (__SLUG__)", () => {
  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("__SLUG__");
    expect(tool.name.length).toBeGreaterThan(0);
    expect(tool.description.length).toBeGreaterThan(0);
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("handles normal and empty inputs", () => {
    expect(runTemplateTool("  hello   world  ", "compact")).toBe("hello world");
    expect(() => runTemplateTool("   ", "standard")).toThrow();
  });
});
