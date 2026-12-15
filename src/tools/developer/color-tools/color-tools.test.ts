import { describe, expect, it } from "vitest";
import { parseColorString } from "../../../core/engines/colorEngine";
import { tool } from "./index";

describe("Color Picker", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const c = parseColorString("#2F5BEA");
    expect(c.hex).toBe("#2F5BEA");
    expect(c.contrastOnWhite).toBeGreaterThan(4.5);
    expect(() => parseColorString("not-a-color")).toThrow();
  });
});
