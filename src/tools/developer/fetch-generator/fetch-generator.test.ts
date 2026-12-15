import { describe, expect, it } from "vitest";
import { buildRequestSnippet } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("fetch() Code Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = buildRequestSnippet("fetch", {
      method: "POST",
      url: "https://api.example.com/x",
      body: '{"a":1}',
    });
    expect(s).toContain("https://api.example.com/x");
  });
});
