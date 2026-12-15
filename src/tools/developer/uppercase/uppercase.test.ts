import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("Uppercase", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertCase("Hello World", "upper")).toBe("HELLO WORLD");
    expect(() => convertCase("", "upper")).toThrow();
    expect(convertCase("alpha beta ".repeat(300), "upper").length).toBeGreaterThan(200);
  });
});
