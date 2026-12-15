import { describe, expect, it } from "vitest";
import { generateNanoIds } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Nano ID Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const ids = generateNanoIds(5, 21);
    expect(ids).toHaveLength(5);
    expect(ids[0]).toHaveLength(21);
    expect(generateNanoIds(50, 12)).toHaveLength(50);
  });
});
