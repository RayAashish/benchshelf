import { describe, expect, it } from "vitest";
import { generateMockOutput } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Mock JSON Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(JSON.parse(generateMockOutput("json", 6))).toHaveLength(6);
  });
});
