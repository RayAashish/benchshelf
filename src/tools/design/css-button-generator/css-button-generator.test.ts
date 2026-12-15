import { describe, expect, it } from "vitest";
import { buildCssButtonStyles } from "../../../core/engines/designEngine";
describe("css-button-generator", () => {
  it("outputs clean button HTML and CSS classes", () => {
    const res = buildCssButtonStyles({
      label: "Save file",
      bgColor: "#2F5BEA",
      textColor: "#FFFFFF",
      paddingY: 12,
      paddingX: 20,
      radius: 12,
      fontSize: 15,
    });
    expect(res.html).toContain(">Save file</button>");
    expect(res.css).toContain("background: #2F5BEA;");
  });
  it("sanitizes angle brackets from empty or untrusted labels", () => {
    const res = buildCssButtonStyles({
      label: "<script>",
      bgColor: "#111111",
      textColor: "#FFFFFF",
      paddingY: 0,
      paddingX: 0,
      radius: -4,
      fontSize: 6,
    });
    expect(res.html).not.toContain("<script>");
  });
});
