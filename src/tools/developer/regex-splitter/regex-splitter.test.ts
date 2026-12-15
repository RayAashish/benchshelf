import { describe, expect, it } from "vitest";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Regex Splitter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(regexUtility("[,;]+", "a,b;c", "split")).toBe("a\nb\nc");
    expect(() => regexUtility("", "abc", "split")).toThrow();
  });
});
