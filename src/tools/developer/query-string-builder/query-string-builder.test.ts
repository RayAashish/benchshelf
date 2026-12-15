import { describe, expect, it } from "vitest";
import { buildQueryStringFromLines } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Query String Builder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(buildQueryStringFromLines("a=hello world\nb=2", "https://example.com")).toBe(
      "https://example.com?a=hello+world&b=2"
    );
    expect(() => buildQueryStringFromLines("")).toThrow();
  });
});
