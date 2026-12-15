import { describe, expect, it } from "vitest";
import { transformLines } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Reverse Lines", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(transformLines("1\n2\n3", "reverse")).toBe("3\n2\n1");
    expect(() => transformLines("", "reverse")).toThrow();
    const big = Array.from({ length: 1000 }, (_, i) => String(i)).join("\n");
    expect(transformLines(big, "reverse").split("\n")[0]).toBe("999");
  });
});
