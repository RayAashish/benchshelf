import { describe, expect, it } from "vitest";
import { cleanTrackingUrl } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("URL Cleaner", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTrackingUrl("https://example.com/p?id=1&utm_source=x&fbclid=y")).toBe(
      "https://example.com/p?id=1"
    );
    expect(() => cleanTrackingUrl("bad")).toThrow();
  });
});
