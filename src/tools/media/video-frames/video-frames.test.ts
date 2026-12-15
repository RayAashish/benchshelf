import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("Video Frame Extractor", () => {
  const bytes = new Uint8Array(
    fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.mp4"))
  );
  const file = {
    name: "sample.mp4",
    size: bytes.byteLength,
    type: "video/mp4",
    bytes,
  };

  it("processes the real fixture cleanly and checks validation bounds", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const result = await processMediaFile({
      file,

      operation: "video-frames",
      ...{ format: "png", fps: 4, maxFrames: 4, suggestedName: "frames.zip" },
    });
    expect(result.outputSize).toBeGreaterThan(0);

    await expect(
      processMediaFile({
        file: { name: "empty.mp4", size: 0, type: "video/mp4", bytes: new Uint8Array(0) },
        operation: "video-frames",
        format: "png",
        fps: 4,
        maxFrames: 4,
        suggestedName: "frames.zip",
      })
    ).rejects.toThrow();
  });

  it("handles large media byte buffers cleanly", async () => {
    const largeBytes = new Uint8Array(256 * 1024);
    largeBytes.set(bytes.subarray(0, Math.min(bytes.byteLength, largeBytes.byteLength)));
    const largeFile = {
      name: "large-sample.mp4",
      size: largeBytes.byteLength,
      type: "video/mp4",
      bytes: largeBytes,
    };
    const result = await processMediaFile({
      file: largeFile,

      operation: "video-frames",
      ...{ format: "png", fps: 4, maxFrames: 4, suggestedName: "frames.zip" },
    });
    expect(result.outputSize).toBeGreaterThan(0);
  });
});
