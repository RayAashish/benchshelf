import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractZipArchive, inspectZipArchive } from "../../../core/engines/zipEngine";
import { tool } from "./index";

describe("files/zip-extract", () => {
  it("inspects and extracts entries from sample.zip fixture", async () => {
    expect(tool.id).toBe("zip-extract");
    const zipBytes = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.zip"))
    );
    const info = await inspectZipArchive(zipBytes);
    expect(info.map((e) => e.name)).toEqual(["readme.txt", "data/sample.json"]);

    const extracted = await extractZipArchive(zipBytes);
    expect(extracted).toHaveLength(2);
    expect(new TextDecoder().decode(extracted[0].bytes)).toContain("Inside sample zip");
  });

  it("rejects empty or corrupt ZIP bytes", async () => {
    await expect(extractZipArchive(new Uint8Array())).rejects.toThrow();
    await expect(extractZipArchive(new TextEncoder().encode("not a zip"))).rejects.toThrow();
  });
});
