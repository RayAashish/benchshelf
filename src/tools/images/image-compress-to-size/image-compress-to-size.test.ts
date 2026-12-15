import { describe, expect, it } from "vitest";
import { compressImageToTargetSize } from "../../../core/engines/formImageEngine";
import { tool } from "./index";

describe("images/image-compress-to-size", () => {
  it("exports valid metadata and forms highlight", () => {
    expect(tool.id).toBe("image-compress-to-size");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects empty images and impossibly tiny limits cleanly", async () => {
    await expect(
      compressImageToTargetSize(new Uint8Array(), "empty.jpg", { maxBytes: 2048 })
    ).rejects.toThrow();

    await expect(
      compressImageToTargetSize(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), "tiny.jpg", {
        maxBytes: 120,
      })
    ).rejects.toThrow(/too small/i);

    await expect(
      compressImageToTargetSize(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), "bad.jpg", {
        maxBytes: 10240,
        minBytes: 20480,
      })
    ).rejects.toThrow(/smaller than/i);
  });
});
