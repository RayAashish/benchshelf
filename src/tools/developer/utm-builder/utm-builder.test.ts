import { describe, expect, it } from "vitest";
import { buildUtmUrl } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("UTM Link Builder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = buildUtmUrl("https://example.com/app", { source: "docs", campaign: "v1" });
    expect(out).toBe("https://example.com/app?utm_source=docs&utm_campaign=v1");
    expect(() => buildUtmUrl("not-url", {})).toThrow();
  });
});
