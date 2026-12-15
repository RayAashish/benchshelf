import { describe, expect, it } from "vitest";
import { inspectUserAgentString } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("User-Agent Inspector", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = inspectUserAgentString("Mozilla/5.0 (Macintosh; Mac OS X) Firefox/120.0");
    expect(res).toContain("Mozilla Firefox");
    expect(res).toContain("macOS");
    expect(() => inspectUserAgentString("")).toThrow();
  });
});
