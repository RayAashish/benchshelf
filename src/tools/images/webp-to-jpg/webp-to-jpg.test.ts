import { describe, expect, it } from "vitest";
import { detectImageFormat, validateImageBytes } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("images/webp-to-jpg", () => {
  it("exports metadata and detects RIFF WebP header", () => {
    expect(tool.id).toBe("webp-to-jpg");
    expect(tool.status).toBe("ready");
    const webpHeader = new Uint8Array(16);
    webpHeader.set([0x52, 0x49, 0x46, 0x46], 0);
    webpHeader.set([0x57, 0x45, 0x42, 0x50], 8);
    expect(detectImageFormat(webpHeader, "sample.webp")).toBe("webp");
  });

  it("rejects empty or invalid input", () => {
    expect(() => validateImageBytes(new Uint8Array())).toThrow();
    expect(() => validateImageBytes(new TextEncoder().encode("not webp"))).toThrow();
  });
});
