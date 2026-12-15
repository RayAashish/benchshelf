import { describe, expect, it } from "vitest";
import { buildNeoBrutalismCss } from "../../../core/engines/designEngine";
describe("neo-brutalism-generator", () => {
  it("creates hard 0-blur offset shadows and crisp borders", () => {
    const out = buildNeoBrutalismCss({
      background: "#FFE156",
      borderColor: "#1B1B1A",
      borderWidth: 3,
      offsetX: 6,
      offsetY: 6,
      radius: 8,
    });
    expect(out.boxShadow).toBe("6px 6px 0px #1B1B1A");
    expect(out.css).toContain("border: 3px solid #1B1B1A;");
  });
});
