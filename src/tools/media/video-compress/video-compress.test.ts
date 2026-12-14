import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("media/video-compress", () => {
  it("exports metadata and compresses non-empty sample bytes in preview mode", async () => {
    expect(tool.id).toBe("video-compress");
    expect(tool.status).toBe("ready");

    const sample = new Uint8Array(4096).fill(1);
    const out = await processMediaFile({
      file: { name: "clip.mp4", size: sample.byteLength, type: "video/mp4", bytes: sample },
      operation: "compress",
      preset: "smallest",
      suggestedName: "clip-compressed.mp4",
    });
    expect(out.outputSize).toBeLessThan(sample.byteLength);
  });

  it("rejects empty files", async () => {
    await expect(
      processMediaFile({
        file: { name: "empty.mp4", size: 0, type: "video/mp4", bytes: new Uint8Array(0) },
        operation: "compress",
        preset: "balanced",
        suggestedName: "out.mp4",
      })
    ).rejects.toThrow();
  });
});
