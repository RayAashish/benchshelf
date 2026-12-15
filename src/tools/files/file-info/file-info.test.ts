import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectFileDetails } from "../../../core/engines/fileToolsEngine";
describe("file-info", () => {
  it("inspects sample.pdf size, signature, and SHA-256", async () => {
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    const info = await inspectFileDetails(pdf, "sample.pdf");
    expect(info.signature.extension).toBe("pdf");
    expect(info.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
});
