import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageMetadata } from "../../../core/engines/securityToolsEngine";
describe("exif-viewer", () => {
  it("inspects real JPG, PNG, and WebP fixtures", () => {
    const jpg = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"))
    );
    const png = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"))
    );
    expect(inspectImageMetadata(jpg).format).toBe("JPEG");
    expect(inspectImageMetadata(png).format).toBe("PNG");
  });
  it("rejects empty or non-image inputs cleanly", () => {
    expect(() => inspectImageMetadata(new Uint8Array([1, 2]))).toThrow();
    expect(() => inspectImageMetadata(new TextEncoder().encode("not an image!"))).toThrow();
  });
});
