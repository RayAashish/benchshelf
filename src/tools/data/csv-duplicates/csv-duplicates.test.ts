import { describe, expect, it } from "vitest";
import { dedupeCsvRows } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Duplicate Remover", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = dedupeCsvRows("a,b\n1,2\n1,2\n3,4");
    expect(res.removedCount).toBe(1);
    expect(res.keptCount).toBe(2);
    expect(() => dedupeCsvRows("")).toThrow();
    const big = ["id", ...Array.from({ length: 500 }, (_, i) => String(i % 100))].join("\n");
    expect(dedupeCsvRows(big).keptCount).toBe(100);
  });
});
