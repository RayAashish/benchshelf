import { describe, expect, it } from "vitest";
import { findDuplicateFiles } from "../../../core/engines/fileToolsEngine";
describe("duplicate-files", () => {
  it("groups exact duplicate contents even across different filenames", async () => {
    const bytes = new TextEncoder().encode("duplicate payload");
    const unique = new TextEncoder().encode("unique payload");
    const res = await findDuplicateFiles([
      { name: "a.txt", bytes },
      { name: "copy-of-a.txt", bytes: new Uint8Array(bytes) },
      { name: "b.txt", bytes: unique },
    ]);
    expect(res.duplicateGroups.length).toBe(1);
    expect(res.wastedBytes).toBe(bytes.byteLength);
  });
});
