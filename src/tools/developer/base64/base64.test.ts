import { describe, expect, it } from "vitest";
import { decodeBase64Text, encodeBase64Text } from "../../../core/engines/codecs";
import { tool } from "./index";

describe("developer/base64", () => {
  it("encodes and decodes UTF-8 text and URL-safe variants", () => {
    expect(tool.id).toBe("base64");
    const encoded = encodeBase64Text("Hello, Benchshelf! 🚀");
    expect(decodeBase64Text(encoded)).toBe("Hello, Benchshelf! 🚀");

    const urlSafe = encodeBase64Text("subjects?_d=1+2", true);
    expect(urlSafe).not.toMatch(/[+/=]/);
    expect(decodeBase64Text(urlSafe)).toBe("subjects?_d=1+2");
  });

  it("rejects empty or invalid Base64 strings", () => {
    expect(() => encodeBase64Text("")).toThrow();
    expect(() => decodeBase64Text("   ")).toThrow();
    expect(() => decodeBase64Text("@@@not-base64@@@")).toThrow();
  });

  it("handles large 250KB strings cleanly", () => {
    const big = "Benchshelf-".repeat(32000);
    const enc = encodeBase64Text(big);
    expect(decodeBase64Text(enc)).toBe(big);
  });
});
