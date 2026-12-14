import { describe, expect, it } from "vitest";
import { computeAspectDimensions } from "../../../core/engines/imageEngine";
import { resolveResizeTarget, tool } from "./index";

describe("images/image-resize", () => {
  it("exports valid metadata and calculates aspect-preserving targets", () => {
    expect(tool.id).toBe("image-resize");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("ready");

    expect(resolveResizeTarget("half", 1600, 900)).toEqual({ width: 800, height: 450 });
    expect(resolveResizeTarget("1080", 2160, 1080)).toEqual({ width: 1080, height: 540 });
    expect(resolveResizeTarget("custom", 1000, 500, 400, 400, false)).toEqual({
      width: 400,
      height: 400,
    });
  });

  it("rejects non-positive original dimensions", () => {
    expect(() => computeAspectDimensions(0, 100, 50)).toThrow();
    expect(() => computeAspectDimensions(100, -1, 50)).toThrow();
  });

  it("handles huge image dimensions safely without precision overflow", () => {
    const res = resolveResizeTarget("1920", 16000, 9000);
    expect(res).toEqual({ width: 1920, height: 1080 });
  });
});
