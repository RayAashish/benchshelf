import { describe, expect, it } from "vitest";
import { buildBorderRadiusCss } from "../../../core/engines/designEngine";
describe("border-radius", () => {
  it("builds uniform and per-corner border radius CSS", () => {
    expect(buildBorderRadiusCss(16, 16, 16, 16, "px").css).toBe("border-radius: 16px;");
    expect(buildBorderRadiusCss(12, 0, 24, 8, "px").value).toBe("12px 0px 24px 8px");
  });
  it("clamps negative inputs and handles large percent stress input", () => {
    expect(buildBorderRadiusCss(-5, 50, 50, 50, "%").value).toBe("0% 50% 50% 50%");
    expect(buildBorderRadiusCss(999, 999, 999, 999, "px").css).toBe("border-radius: 999px;");
  });
});
