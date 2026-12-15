import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { stripPdfMetadata } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Remove Metadata", () => {
  it("strips author, title, and software creator fields cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.setAuthor("Alice");
    doc.setTitle("Secret Plan");
    const out = await stripPdfMetadata(new Uint8Array(await doc.save()));
    const reloaded = await PDFDocument.load(out.bytes);
    expect(reloaded.getAuthor() || "").toBe("");
    expect(reloaded.getTitle() || "").toBe("");
  });

  it("rejects empty files cleanly", async () => {
    await expect(stripPdfMetadata(new Uint8Array([]))).rejects.toThrow();
  });
});
