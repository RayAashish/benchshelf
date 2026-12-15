import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("Audio Fade", () => {
  const bytes = new Uint8Array(
    fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.mp3"))
  );
  const file = {
    name: "sample.mp3",
    size: bytes.byteLength,
    type: "audio/mpeg",
    bytes,
  };

  it("processes the real fixture cleanly and checks validation bounds", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const result = await processMediaFile({
      file,

      operation: "audio-fade",
      ...{ fadeIn: 0.5, fadeOut: 0.5, durationSeconds: 2, suggestedName: "faded.mp3" },
    });
    expect(result.outputSize).toBeGreaterThan(0);

    await expect(
      processMediaFile({
        file: { name: "empty.mp3", size: 0, type: "audio/mpeg", bytes: new Uint8Array(0) },
        operation: "audio-fade",
        fadeIn: 0.5,
        fadeOut: 0.5,
        durationSeconds: 2,
        suggestedName: "faded.mp3",
      })
    ).rejects.toThrow();
  });

  it("handles large media byte buffers cleanly", async () => {
    const largeBytes = new Uint8Array(256 * 1024);
    largeBytes.set(bytes.subarray(0, Math.min(bytes.byteLength, largeBytes.byteLength)));
    const largeFile = {
      name: "large-sample.mp3",
      size: largeBytes.byteLength,
      type: "audio/mpeg",
      bytes: largeBytes,
    };
    const result = await processMediaFile({
      file: largeFile,

      operation: "audio-fade",
      ...{ fadeIn: 0.5, fadeOut: 0.5, durationSeconds: 2, suggestedName: "faded.mp3" },
    });
    expect(result.outputSize).toBeGreaterThan(0);
  });
});
