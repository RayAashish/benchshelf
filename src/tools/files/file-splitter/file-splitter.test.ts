import { describe, expect, it } from "vitest";
import {
  rejoinChunksFromZip,
  splitFileIntoChunksZip,
} from "../../../core/engines/extraToolsEngine";
describe("file-splitter", () => {
  it("splits binary bytes into exact parts and reassembles cleanly", async () => {
    const raw = new Uint8Array(3500).map((_, i) => i % 251);
    const split = await splitFileIntoChunksZip(raw, "sample.bin", 1);
    expect(split.partCount).toBe(4);
    const restored = await rejoinChunksFromZip(split.zipBytes);
    expect(restored).toEqual(raw);
  });
});
