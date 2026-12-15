import { describe, expect, it } from "vitest";
import { decodeWavPcm16, generateDtmfWav } from "../../../core/engines/audioSynthEngine";
import { tool } from "./index";

describe("DTMF Tone Generator", () => {
  it("generates valid 16-bit PCM WAV output and rejects invalid parameters", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const out = generateDtmfWav({ digits: "123#", toneMs: 100, gapMs: 50 });
    expect(out.normalizedDigits).toBe("123#");
    const wav = decodeWavPcm16(out.bytes);
    expect(wav.sampleRate).toBe(44100);
    expect(wav.durationSeconds).toBeGreaterThan(0.35);

    expect(() => generateDtmfWav({ digits: "---" })).toThrow();
    const longSeq = generateDtmfWav({ digits: "0123456789*#ABCD", toneMs: 120 });
    expect(longSeq.bytes.byteLength).toBeGreaterThan(out.bytes.byteLength);
  });
});
