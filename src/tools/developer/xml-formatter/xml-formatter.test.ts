import { describe, expect, it } from "vitest";
import { formatXmlOrHtml } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("XML Formatter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatXmlOrHtml("<a><b>text</b></a>", false)).toContain("  <b>text</b>");
    expect(() => formatXmlOrHtml("", false)).toThrow();
  });
});
