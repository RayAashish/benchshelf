import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertPdfBytes } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

describe("PDF Presentation", () => {
  it("validates fixture PDF bytes and guide contract cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    expect(() => assertPdfBytes(pdf)).not.toThrow();
  });

  it("rejects empty or invalid bytes safely", () => {
    expect(() => assertPdfBytes(new Uint8Array([]))).toThrow();
  });
});
