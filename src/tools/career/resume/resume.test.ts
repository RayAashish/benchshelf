import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { generateResumePdf } from "../../../core/engines/documentPdfEngine";
import { tool } from "./index";

describe("career/resume", () => {
  it("exports a clean single-page PDF résumé locally", async () => {
    expect(tool.id).toBe("resume");
    const pdfBytes = await generateResumePdf({
      fullName: "Ada Lovelace",
      headline: "Mathematician",
      email: "ada@example.com",
      phone: "",
      location: "London",
      summary: "Pioneer of computer programming.",
      skills: "Algorithms, Mathematics",
      education: "University of London",
      experiences: [
        {
          role: "Analyst",
          company: "Analytical Engine Lab",
          period: "1842 – 1843",
          highlights: "Wrote the first algorithm intended for a machine.",
        },
      ],
    });
    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(1);
  });

  it("rejects empty full name", async () => {
    await expect(
      generateResumePdf({
        fullName: " ",
        headline: "",
        email: "",
        phone: "",
        location: "",
        summary: "",
        skills: "",
        education: "",
        experiences: [],
      })
    ).rejects.toThrow();
  });
});
