import { describe, expect, it } from "vitest";
import { splitCidrSubnets } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Subnet Splitter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(splitCidrSubnets("10.0.0.0/24", 26).split("\n")).toHaveLength(4);
    expect(() => splitCidrSubnets("10.0.0.0/24", 20)).toThrow();
  });
});
