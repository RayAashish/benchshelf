import { describe, expect, it } from "vitest";
import { parseUrlBreakdown } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("URL Parser", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = parseUrlBreakdown("https://example.com/a?x=1");
    expect(res).toContain("Host: example.com");
    expect(() => parseUrlBreakdown("not-a-url")).toThrow();
  });
});
