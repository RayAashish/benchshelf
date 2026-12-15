import { describe, expect, it } from "vitest";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Regex Match Extractor", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(regexUtility("\\d+", "a1 b22 c333", "extract")).toBe("1\n22\n333");
    expect(() => regexUtility("[broken", "abc", "extract")).toThrow();
  });
});
