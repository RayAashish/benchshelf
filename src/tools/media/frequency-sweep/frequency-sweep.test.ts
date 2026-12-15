import { describe, expect, it } from "vitest";
import { decodeWavPcm16, generateFrequencySweepWav } from "../../../core/engines/audioSynthEngine";
import { tool } from "./index";

describe("Frequency Sweep", () => {
  it("generates valid 16-bit PCM WAV output and rejects invalid parameters", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const out = generateFrequencySweepWav({
      startHz: 100,
      endHz: 2000,
      durationSeconds: 1,
      curve: "logarithmic",
    });
    const wav = decodeWavPcm16(out.bytes);
    expect(wav.durationSeconds).toBeCloseTo(1, 2);

    expect(() =>
      generateFrequencySweepWav({ startHz: 400, endHz: 400, durationSeconds: 1, curve: "linear" })
    ).toThrow();
    const longer = generateFrequencySweepWav({
      startHz: 50,
      endHz: 8000,
      durationSeconds: 3,
      curve: "linear",
    });
    expect(longer.bytes.byteLength).toBeGreaterThan(out.bytes.byteLength);
  });
});
