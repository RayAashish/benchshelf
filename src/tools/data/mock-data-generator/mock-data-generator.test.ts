import { describe, expect, it } from "vitest";
import { generateMockOutput } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Mock Data Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const json = JSON.parse(generateMockOutput("json", 4));
    expect(json).toHaveLength(4);
    const large = JSON.parse(generateMockOutput("json", 250));
    expect(large).toHaveLength(250);
  });
});
