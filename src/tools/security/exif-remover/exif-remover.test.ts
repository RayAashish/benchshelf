import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectMetadataPresence, stripImageExif } from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("security/exif-remover", () => {
  it("detects embedded APP1 EXIF segment in sample.jpg fixture", () => {
    expect(tool.id).toBe("exif-remover");
    const jpgWithExif = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"))
    );
    expect(detectMetadataPresence(jpgWithExif)).toBe(true);
    expect(detectMetadataPresence(new Uint8Array([0xff, 0xd8, 0xff, 0xda]))).toBe(false);
  });

  it("rejects empty files cleanly", async () => {
    await expect(stripImageExif(new Uint8Array(), "empty.jpg")).rejects.toThrow();
  });
});
