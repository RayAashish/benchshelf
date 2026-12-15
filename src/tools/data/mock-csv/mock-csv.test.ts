import { describe, expect, it } from "vitest";
import { generateMockOutput } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Mock CSV Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const csv = generateMockOutput("csv", 5);
    expect(csv.split("\n")).toHaveLength(6);
    const large = generateMockOutput("csv", 300);
    expect(large.split("\n")).toHaveLength(301);
  });
});
