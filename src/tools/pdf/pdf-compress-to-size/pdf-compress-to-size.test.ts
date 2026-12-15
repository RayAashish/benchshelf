import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compressPdfToTargetSize } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("pdf/pdf-compress-to-size", () => {
  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("pdf-compress-to-size");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("compresses real sample PDF under a comfortable limit and rejects impossible limits cleanly", async () => {
    const pdf = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.pdf")));
    const out = await compressPdfToTargetSize(pdf, { maxBytes: 50 * 1024 });
    expect(out.bytes.byteLength).toBeLessThanOrEqual(50 * 1024);
    expect(out.pageCount).toBe(2);

    await expect(compressPdfToTargetSize(pdf, { maxBytes: 200 })).rejects.toThrow(/too small/i);
    await expect(compressPdfToTargetSize(new Uint8Array(), { maxBytes: 5000 })).rejects.toThrow();
  });
});
