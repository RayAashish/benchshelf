import { describe, expect, it } from "vitest";
import {
  exportCoverLetterPdf,
  formatCoverLetterText,
  SAMPLE_COVER_LETTER,
} from "../../../core/engines/careerEngine";
describe("cover-letter", () => {
  it("formats readable cover letter text and produces valid PDF bytes", async () => {
    const text = formatCoverLetterText(SAMPLE_COVER_LETTER);
    expect(text).toContain("Dear Hiring Team,");
    const pdf = await exportCoverLetterPdf(SAMPLE_COVER_LETTER);
    expect(String.fromCharCode(...pdf.subarray(0, 5))).toBe("%PDF-");
  });
  it("keeps empty draft graceful without throwing on format", () => {
    const empty = {
      yourName: "",
      yourEmail: "",
      yourLocation: "",
      date: "",
      recipientName: "",
      companyName: "",
      roleTitle: "",
      opening: "",
      bodyParagraph: "",
      closingParagraph: "",
    };
    expect(formatCoverLetterText(empty)).toContain("Sincerely,");
  });
});
