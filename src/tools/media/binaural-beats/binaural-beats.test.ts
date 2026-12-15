import { describe, expect, it } from "vitest";
import { decodeWavPcm16, generateBinauralBeatsWav } from "../../../core/engines/audioSynthEngine";
import { tool } from "./index";

describe("Binaural Beats", () => {
  it("generates valid 16-bit PCM WAV output and rejects invalid parameters", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const out = generateBinauralBeatsWav({ carrierHz: 200, beatHz: 10, durationSeconds: 1 });
    expect(out.leftHz).toBe(195);
    expect(out.rightHz).toBe(205);
    const wav = decodeWavPcm16(out.bytes);
    expect(wav.channels).toBe(2);
    expect(wav.durationSeconds).toBeCloseTo(1, 2);

    expect(() =>
      generateBinauralBeatsWav({ carrierHz: 10, beatHz: 10, durationSeconds: 1 })
    ).toThrow();
    const longer = generateBinauralBeatsWav({ carrierHz: 220, beatHz: 6, durationSeconds: 4 });
    expect(longer.bytes.byteLength).toBeGreaterThan(out.bytes.byteLength);
  });
});
