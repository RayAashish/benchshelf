import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("media/video-converter", () => {
  it("exports metadata and builds converted output details", async () => {
    expect(tool.id).toBe("video-converter");
    expect(tool.status).toBe("ready");

    const sample = new Uint8Array(2048).fill(7);
    const out = await processMediaFile({
      file: { name: "movie.mov", size: sample.byteLength, type: "video/quicktime", bytes: sample },
      operation: "convert",
      format: "mp4",
      suggestedName: "movie.mp4",
    });
    expect(out.suggestedName).toBe("movie.mp4");
    expect(out.outputSize).toBeGreaterThan(0);
  });

  it("rejects empty files", async () => {
    await expect(
      processMediaFile({
        file: { name: "empty.mov", size: 0, type: "video/quicktime", bytes: new Uint8Array(0) },
        operation: "convert",
        format: "webm",
        suggestedName: "empty.webm",
      })
    ).rejects.toThrow();
  });
});
