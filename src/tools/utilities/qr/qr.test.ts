// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { generateQrSvg, tool } from "./index";

describe("utilities/qr", () => {
  it("generates sanitized SVG QR codes locally", async () => {
    expect(tool.id).toBe("qr");
    const svg = await generateQrSvg("https://example.com", "M");
    expect(svg).toContain("<svg");
    expect(svg).toContain("<path");
  });

  it("rejects empty text and handles long payloads up to capacity", async () => {
    await expect(generateQrSvg("   ")).rejects.toThrow();
    const longSvg = await generateQrSvg("A".repeat(400), "L");
    expect(longSvg).toContain("<svg");
  });
});
