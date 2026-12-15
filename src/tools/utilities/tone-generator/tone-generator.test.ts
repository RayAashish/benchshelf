import { describe, expect, it } from "vitest";
import { generateToneWav } from "../../../core/engines/utilitiesInteractiveEngine";
describe("tone-generator", () => {
  it("runs local engine logic cleanly", async () => {
    const res = generateToneWav(440, "sine", 1, 22050);
    expect(String.fromCharCode(...res.wavBytes.subarray(0, 4))).toBe("RIFF");
  });
});
