import { describe, expect, it } from "vitest";
import { formatCameraErrorMessage, tool } from "./index";

describe("Webcam Photo", () => {
  it("registers as ready with required guide and clear camera permission help", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatCameraErrorMessage(new Error("Permission denied"))).toContain(
      "Privacy & Security"
    );
    expect(formatCameraErrorMessage(new Error("Requested device not found"))).toContain(
      "No camera"
    );
  });

  it("handles unknown errors safely", () => {
    expect(formatCameraErrorMessage(null)).toContain("Could not access");
  });
});
