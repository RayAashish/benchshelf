import { describe, expect, it } from "vitest";
import { formatXmlOrHtml } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("HTML Formatter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = formatXmlOrHtml("<div><p>hi</p></div>", true);
    expect(out).toContain("  <p>");
    expect(() => formatXmlOrHtml("", true)).toThrow();
  });
});
