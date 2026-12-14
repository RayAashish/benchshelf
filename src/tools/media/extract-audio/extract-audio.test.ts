import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("media/extract-audio", () => {
  it("exports metadata and handles valid audio extraction request", async () => {
    expect(tool.id).toBe("extract-audio");
    expect(tool.status).toBe("ready");

    const sample = new Uint8Array(2048).fill(3);
    const out = await processMediaFile({
      file: { name: "clip.mp4", size: sample.byteLength, type: "video/mp4", bytes: sample },
      operation: "extract-audio",
      format: "mp3",
      suggestedName: "clip.mp3",
    });
    expect(out.suggestedName).toBe("clip.mp3");
    expect(out.outputSize).toBeGreaterThan(0);
  });

  it("rejects empty files", async () => {
    await expect(
      processMediaFile({
        file: { name: "empty.mp4", size: 0, type: "video/mp4", bytes: new Uint8Array(0) },
        operation: "extract-audio",
        format: "wav",
        suggestedName: "empty.wav",
      })
    ).rejects.toThrow();
  });
});
