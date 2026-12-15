import { describe, expect, it } from "vitest";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Remove Extra Spaces", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTextWhitespace("hi    there", "collapse-spaces")).toBe("hi there");
    expect(() => cleanTextWhitespace("", "collapse-spaces")).toThrow();
    expect(cleanTextWhitespace("a    b\n".repeat(1000), "collapse-spaces")).toContain("a b");
  });
});
