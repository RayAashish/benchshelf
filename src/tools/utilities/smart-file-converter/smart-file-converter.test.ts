import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { suggestToolsForFile } from "../../../core/engines/extraToolsEngine";
describe("smart-file-converter", () => {
  it("suggests image tools for sample.jpg and PDF tools for sample.pdf", () => {
    const jpg = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"))
    );
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    expect(
      suggestToolsForFile(jpg, "photo.jpg").recommended.some((r) => r.toolId === "image-compress")
    ).toBe(true);
    expect(
      suggestToolsForFile(pdf, "doc.pdf").recommended.some((r) => r.toolId === "pdf-compress")
    ).toBe(true);
  });
});
