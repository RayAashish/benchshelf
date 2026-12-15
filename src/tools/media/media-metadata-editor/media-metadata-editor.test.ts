import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { processMediaFile } from "../../../core/engines/mediaEngine";
describe("media-metadata-editor", () => {
  it("runs edit-metadata cleanly on sample.mp3 fixture", async () => {
    const bytes = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.mp3"))
    );
    const res = await processMediaFile({
      file: { name: "sample.mp3", size: bytes.byteLength, type: "audio/mpeg", bytes },
      operation: "edit-metadata",
      metadataEntries: [["title", "Offline Track"]],
      stripMetadata: true,
      suggestedName: "sample-tagged.mp3",
    });
    expect(res.outputSize).toBeGreaterThan(0);
  });
  it("rejects empty files cleanly", async () => {
    await expect(
      processMediaFile({
        file: { name: "empty.mp3", size: 0, type: "audio/mpeg", bytes: new Uint8Array(0) },
        operation: "edit-metadata",
        suggestedName: "empty-out.mp3",
      })
    ).rejects.toThrow();
  });
});
