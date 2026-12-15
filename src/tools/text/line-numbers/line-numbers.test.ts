import { describe, expect, it } from "vitest";
import { transformLines } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Line Numbers", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(transformLines("a\nb", "number")).toBe("1. a\n2. b");
    expect(() => transformLines("", "number")).toThrow();
    const big = Array(500).fill("x").join("\n");
    expect(transformLines(big, "number").endsWith("500. x")).toBe(true);
  });
});
