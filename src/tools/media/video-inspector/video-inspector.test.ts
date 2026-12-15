import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { encodeWavPcm16, renderAudioVisualSvg } from "../../../core/engines/audioSynthEngine";
import { inspectMediaBytes, inspectMediaFile } from "../../../core/engines/mediaInspectEngine";
import { tool } from "./index";

describe("Video Inspector", () => {
  const bytes = new Uint8Array(
    fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.mp4"))
  );

  it("inspects the real media fixture and rejects invalid inputs", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const report = await inspectMediaFile({
      name: "sample.mp4",
      size: bytes.byteLength,
      type: "video/mp4",
      bytes,
    });
    expect(report.hasAudio).toBe(true);
    expect(report.hasVideo).toBe(true);

    expect(() => inspectMediaBytes("bad.bin", new Uint8Array([1, 2, 3, 4]))).toThrow();
    expect(() => inspectMediaBytes("empty.bin", new Uint8Array(0))).toThrow();
  });

  it("inspects large generated PCM WAV recordings cleanly", () => {
    const largeSamples = new Float32Array(44100 * 2);
    const wavBytes = encodeWavPcm16(largeSamples, null, 44100);
    const parsed = inspectMediaBytes("tone.wav", wavBytes);
    expect(parsed.sampleRate).toBe(44100);
    expect(parsed.durationSeconds).toBeCloseTo(2, 1);
    const svg = renderAudioVisualSvg("waveform", wavBytes, "tone.wav");
    expect(svg.byteLength).toBeGreaterThan(200);
  });
});
