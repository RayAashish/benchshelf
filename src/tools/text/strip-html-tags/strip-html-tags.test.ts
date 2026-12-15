import { describe, expect, it } from "vitest";
import { stripHtmlTags } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Strip HTML Tags", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(stripHtmlTags("<p>Hello <b>Bob</b> &amp; Co</p>")).toBe("Hello Bob & Co");
    expect(() => stripHtmlTags("")).toThrow();
    expect(stripHtmlTags("<span>ok</span> ".repeat(400))).toContain("ok");
  });
});
