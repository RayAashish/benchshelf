import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  createZipArchive,
  extractZipArchive,
  inspectZipArchive,
} from "../../../core/engines/zipEngine";
import { tool } from "./index";

describe("files/zip-create", () => {
  it("packs multiple real fixtures into a valid ZIP archive", async () => {
    expect(tool.id).toBe("zip-create");
    const csv = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"))
    );
    const json = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.json"))
    );

    const zipBytes = await createZipArchive(
      [
        { name: "sample.csv", bytes: csv },
        { name: "sample.json", bytes: json },
      ],
      "smallest"
    );
    const entries = await inspectZipArchive(zipBytes);
    expect(entries.map((e) => e.name)).toEqual(["sample.csv", "sample.json"]);
    const extracted = await extractZipArchive(zipBytes);
    expect(extracted[0].bytes).toEqual(csv);
  });

  it("rejects empty file lists and path-traversal names", async () => {
    await expect(createZipArchive([], "balanced")).rejects.toThrow();
    await expect(
      createZipArchive([{ name: "../escape.txt", bytes: new Uint8Array([1]) }], "balanced")
    ).rejects.toThrow();
  });
});
