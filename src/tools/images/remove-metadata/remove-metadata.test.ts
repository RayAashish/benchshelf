import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectMetadataPresence, stripImageExif } from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("Remove Metadata", () => {
  it("detects synthetic APP1 EXIF marker and verifies contract", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const jpg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    const withApp1 = new Uint8Array(jpg.byteLength + 10);
    withApp1.set(jpg.subarray(0, 2), 0);
    // APP1 marker FF E1 + length 8 + dummy payload
    withApp1.set([0xff, 0xe1, 0x00, 0x08, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 2);
    withApp1.set(jpg.subarray(2), 12);
    expect(detectMetadataPresence(withApp1)).toBe(true);
  });

  it("rejects empty or invalid buffers safely", async () => {
    await expect(stripImageExif(new Uint8Array([]), "empty.jpg")).rejects.toThrow();
  });
});
