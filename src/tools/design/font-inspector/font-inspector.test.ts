import { describe, expect, it } from "vitest";
import { inspectFontBytes } from "../../../core/engines/designEngine";
function makeMinimalTtf(): Uint8Array {
  const familyUtf16 = Buffer.from("TestSans", "utf16le").swap16();
  const strOffset = 6 + 12;
  const nameLen = strOffset + familyUtf16.length;
  const headOff = 12 + 3 * 16;
  const maxpOff = headOff + 20;
  const nameOff = maxpOff + 6;
  const buf = Buffer.alloc(nameOff + nameLen);
  buf.writeUInt32BE(0x00010000, 0);
  buf.writeUInt16BE(3, 4);
  buf.write("head", 12, "ascii");
  buf.writeUInt32BE(headOff, 20);
  buf.writeUInt32BE(20, 24);
  buf.writeUInt16BE(1000, headOff + 18);
  buf.write("maxp", 28, "ascii");
  buf.writeUInt32BE(maxpOff, 36);
  buf.writeUInt32BE(6, 40);
  buf.writeUInt16BE(412, maxpOff + 4);
  buf.write("name", 44, "ascii");
  buf.writeUInt32BE(nameOff, 52);
  buf.writeUInt32BE(nameLen, 56);
  buf.writeUInt16BE(1, nameOff + 2);
  buf.writeUInt16BE(strOffset, nameOff + 4);
  buf.writeUInt16BE(3, nameOff + 6);
  buf.writeUInt16BE(1, nameOff + 12);
  buf.writeUInt16BE(familyUtf16.length, nameOff + 14);
  buf.writeUInt16BE(0, nameOff + 16);
  familyUtf16.copy(buf, nameOff + strOffset);
  return new Uint8Array(buf);
}
describe("font-inspector", () => {
  it("parses TTF SFNT tables, family name, unitsPerEm, and glyph count", () => {
    const info = inspectFontBytes(makeMinimalTtf());
    expect(info.format).toBe("TTF");
    expect(info.familyName).toBe("TestSans");
    expect(info.unitsPerEm).toBe(1000);
    expect(info.numGlyphs).toBe(412);
  });
  it("rejects empty or non-font files clearly", () => {
    expect(() => inspectFontBytes(new Uint8Array([1, 2, 3]))).toThrow();
    expect(() => inspectFontBytes(new Uint8Array(64))).toThrow();
  });
});
