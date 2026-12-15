import { describe, expect, it } from "vitest";
import { transformLines } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Shuffle Lines", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = transformLines("a\nb\nc\nd", "shuffle").split("\n");
    expect(res.sort()).toEqual(["a", "b", "c", "d"]);
    expect(() => transformLines("", "shuffle")).toThrow();
    const big = Array.from({ length: 500 }, (_, i) => String(i)).join("\n");
    expect(transformLines(big, "shuffle").split("\n")).toHaveLength(500);
  });
});
