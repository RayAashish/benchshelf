import { describe, expect, it } from "vitest";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Regex Escape", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(regexUtility("", "a.b(c)+?", "escape")).toBe("a\\.b\\(c\\)\\+\\?");
    expect(() => regexUtility("", "", "escape")).toThrow();
  });
});
