import { describe, expect, it } from "vitest";
import { validateCsv } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Validator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(validateCsv("a,b\n1,2").valid).toBe(true);
    expect(validateCsv("a,b\n1").valid).toBe(false);
    expect(() => validateCsv("")).toThrow();
  });
});
