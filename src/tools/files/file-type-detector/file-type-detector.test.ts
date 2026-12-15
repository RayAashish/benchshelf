import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectFileSignature } from "../../../core/engines/fileToolsEngine";
describe("file-type-detector", () => {
  it("detects PNG magic bytes even when misnamed as .jpg", () => {
    const png = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"))
    );
    const res = detectFileSignature(png, "fake.jpg");
    expect(res.extension).toBe("png");
    expect(res.extensionMatches).toBe(false);
  });
});
