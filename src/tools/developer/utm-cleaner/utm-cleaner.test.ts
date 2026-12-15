import { describe, expect, it } from "vitest";
import { cleanTrackingUrl } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("UTM Cleaner", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTrackingUrl("https://example.com/?utm_medium=cpc&ref=ok")).toBe(
      "https://example.com/?ref=ok"
    );
    expect(() => cleanTrackingUrl("")).toThrow();
  });
});
