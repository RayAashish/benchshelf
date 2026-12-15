import { describe, expect, it } from "vitest";
import { cleanCsv } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Cleaner", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = cleanCsv("a , b\n\n1 , 2");
    expect(res.rowCount).toBe(2);
    expect(res.csv).toContain("a,b");
    expect(() => cleanCsv("   ")).toThrow();
    const big = Array.from({ length: 400 }, (_, i) => ` a${i} , b `).join("\n");
    expect(cleanCsv(big).rowCount).toBe(400);
  });
});
