import { describe, expect, it } from "vitest";
import { createAnimatedGif, encodeAnimatedGif89a } from "../../../core/engines/gifEngine";
import { tool } from "./index";

describe("GIF Maker", () => {
  it("encodes valid GIF89a looping headers cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const f1 = new Uint8ClampedArray(4 * 4 * 4).fill(220);
    const f2 = new Uint8ClampedArray(4 * 4 * 4).fill(40);
    const gif = encodeAnimatedGif89a(
      [
        { rgba: f1, width: 4, height: 4 },
        { rgba: f2, width: 4, height: 4 },
      ],
      250,
      true
    );
    const hdr = new TextDecoder().decode(gif.subarray(0, 6));
    expect(hdr).toBe("GIF89a");
    expect(gif[gif.byteLength - 1]).toBe(0x3b);
  });

  it("rejects empty frame lists safely", async () => {
    expect(() => encodeAnimatedGif89a([], 200, true)).toThrow();
    await expect(createAnimatedGif([], 200)).rejects.toThrow();
  });
});
