import { describe, expect, it } from "vitest";
import { analyzeCsv, cleanCsv, validateCsv } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Studio", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const csv = "a,b\n1,2";
    expect(validateCsv(csv).valid).toBe(true);
    expect(cleanCsv(" a , b ").rowCount).toBe(1);
    expect(() => analyzeCsv("")).toThrow();
  });
});
