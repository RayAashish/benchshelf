import { describe, expect, it } from "vitest";
import { generateNoiseWav } from "../../../core/engines/utilitiesInteractiveEngine";
describe("noise-generator", () => {
  it("runs local engine logic cleanly", async () => {
    const res = generateNoiseWav("pink", 1, 22050);
    expect(String.fromCharCode(...res.wavBytes.subarray(0, 4))).toBe("RIFF");
  });
});
