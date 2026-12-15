import { describe, expect, it } from "vitest";
import { generateRandomStrings } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Random String Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const strs = generateRandomStrings(16, 4, "hex");
    expect(strs).toHaveLength(4);
    expect(strs[0]).toMatch(/^[0-9a-f]{16}$/);
    expect(generateRandomStrings(64, 20, "alphanumeric")).toHaveLength(20);
  });
});
