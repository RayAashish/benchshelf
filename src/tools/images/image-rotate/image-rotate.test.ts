import { describe, expect, it } from "vitest";
import { validateImageBytes } from "../../../core/engines/imageEngine";
import { describeRotateAction, tool } from "./index";

describe("images/image-rotate", () => {
  it("exports metadata and describes every rotation/flip action", () => {
    expect(tool.id).toBe("image-rotate");
    expect(tool.status).toBe("ready");
    expect(describeRotateAction("cw90")).toContain("90°");
    expect(describeRotateAction("ccw90")).toContain("90°");
    expect(describeRotateAction("180")).toContain("180°");
    expect(describeRotateAction("flip-h")).toContain("horizontally");
    expect(describeRotateAction("flip-v")).toContain("vertically");
  });

  it("rejects empty or invalid image bytes", () => {
    expect(() => validateImageBytes(new Uint8Array())).toThrow();
    expect(() => validateImageBytes(new TextEncoder().encode("bad"))).toThrow();
  });
});
