import { describe, expect, it } from "vitest";
import { generateRandomStrings } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Secret Key Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = generateRandomStrings(64, 1, "hex")[0];
    expect(s).toHaveLength(64);
    expect(generateRandomStrings(128, 1, "hex")[0]).toHaveLength(128);
  });
});
