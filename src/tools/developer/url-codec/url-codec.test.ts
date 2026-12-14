import { describe, expect, it } from "vitest";
import { decodeUrlText, encodeUrlText } from "../../../core/engines/codecs";
import { tool } from "./index";

describe("developer/url-codec", () => {
  it("encodes and decodes URL components and full URLs", () => {
    expect(tool.id).toBe("url-codec");
    expect(encodeUrlText("hello world&a=1", "component")).toBe("hello%20world%26a%3D1");
    expect(decodeUrlText("hello%20world%26a%3D1", "component")).toBe("hello world&a=1");

    const full = encodeUrlText("https://example.com/a b?x=1", "full");
    expect(full).toBe("https://example.com/a%20b?x=1");
    expect(decodeUrlText(full, "full")).toBe("https://example.com/a b?x=1");
  });

  it("rejects empty input and malformed percent sequences", () => {
    expect(() => encodeUrlText("")).toThrow();
    expect(() => decodeUrlText("%E0%A4%A")).toThrow();
  });
});
