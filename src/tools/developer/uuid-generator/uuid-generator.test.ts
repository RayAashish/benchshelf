import { describe, expect, it } from "vitest";
import { generateUuidBatch, tool } from "./index";

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("developer/uuid-generator", () => {
  it("generates valid RFC 4122 UUID v4 strings", () => {
    expect(tool.id).toBe("uuid-generator");
    const list = generateUuidBatch(5);
    expect(list).toHaveLength(5);
    for (const id of list) {
      expect(id).toMatch(UUID_V4_RE);
    }
    expect(new Set(list).size).toBe(5);
  });

  it("supports uppercase, no-hyphens, and clamps extreme counts safely", () => {
    const [formatted] = generateUuidBatch(0, { uppercase: true, noHyphens: true });
    expect(formatted).toMatch(/^[0-9A-F]{32}$/);

    const batch100 = generateUuidBatch(500);
    expect(batch100).toHaveLength(100);
  });
});
