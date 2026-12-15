import { describe, expect, it } from "vitest";
import { buildNeumorphismCss } from "../../../core/engines/designEngine";
describe("neumorphism-generator", () => {
  it("builds twin highlight/shadow CSS and inset mode", () => {
    const raised = buildNeumorphismCss({
      baseColor: "#EAE8E2",
      distance: 10,
      blur: 20,
      intensity: 0.16,
    });
    const pressed = buildNeumorphismCss({
      baseColor: "#EAE8E2",
      distance: 10,
      blur: 20,
      intensity: 0.16,
      concave: true,
    });
    expect(raised.boxShadow).toContain("10px 10px 20px");
    expect(pressed.boxShadow.startsWith("inset ")).toBe(true);
  });
});
