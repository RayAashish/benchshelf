import { describe, expect, it } from "vitest";
import {
  blobToRecordingResult,
  describeCapturePermissionError,
  isMediaCaptureSupported,
  pickSupportedRecordingMime,
} from "../../../core/engines/recorderEngine";
import { tool } from "./index";

describe("Screen Recorder", () => {
  it("configures offline capture mode, friendly permission errors, and Blob saving", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(typeof isMediaCaptureSupported("screen")).toBe("boolean");

    const mime = pickSupportedRecordingMime("screen");
    expect(mime.extension.length).toBeGreaterThan(0);

    const errMsg = describeCapturePermissionError(
      new DOMException("Permission denied", "NotAllowedError"),
      "screen"
    );
    expect(errMsg).toContain("System Settings");

    const largeBlob = new Blob([new Uint8Array(32 * 1024).fill(7)], { type: mime.mimeType });
    const result = await blobToRecordingResult(largeBlob, mime.extension, 2.5);
    expect(result.bytes.byteLength).toBe(32 * 1024);
  });
});
