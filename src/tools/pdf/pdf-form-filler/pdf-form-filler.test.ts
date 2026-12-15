import { describe, expect, it } from "vitest";
import {
  createSampleFillableFormPdf,
  fillPdfFormFields,
  inspectPdfFormFields,
} from "../../../core/engines/pdfFormEngine";
describe("pdf-form-filler", () => {
  it("inspects, fills, and flattens AcroForm fields roundtrip offline", async () => {
    const pdf = await createSampleFillableFormPdf();
    const fields = await inspectPdfFormFields(pdf);
    expect(fields.map((f) => f.name)).toContain("full_name");
    const filled = await fillPdfFormFields(
      pdf,
      { full_name: "Jordan Patel", agree_terms: true },
      true
    );
    expect(filled.filledCount).toBe(2);
    expect((await inspectPdfFormFields(filled.bytes)).length).toBe(0);
  });
  it("rejects corrupt PDF inputs", async () => {
    await expect(inspectPdfFormFields(new TextEncoder().encode("not a pdf"))).rejects.toThrow();
  });
});
