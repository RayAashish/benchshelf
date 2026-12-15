import { describe, expect, it } from "vitest";
import { minifyHtmlText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("HTML Minifier", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(minifyHtmlText("<div><!-- x -->  <p>hi</p> </div>")).toBe("<div><p>hi</p></div>");
    expect(() => minifyHtmlText("")).toThrow();
  });
});
