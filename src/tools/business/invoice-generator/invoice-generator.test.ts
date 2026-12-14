import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  calculateInvoiceTotals,
  generateInvoicePdf,
} from "../../../core/engines/documentPdfEngine";
import { tool } from "./index";

describe("business/invoice-generator", () => {
  it("calculates totals and exports a valid invoice PDF", async () => {
    expect(tool.id).toBe("invoice-generator");
    const totals = calculateInvoiceTotals(
      [
        { description: "Consulting", quantity: 2, unitPrice: 100 },
        { description: "Audit", quantity: 1, unitPrice: 50 },
      ],
      10
    );
    expect(totals).toEqual({ subtotal: 250, taxAmount: 25, total: 275 });

    const pdfBytes = await generateInvoicePdf({
      businessName: "Studio North",
      businessEmail: "hi@studio.local",
      clientName: "Acme Corp",
      invoiceNumber: "007",
      issueDate: "2026-01-01",
      dueDate: "2026-01-15",
      currency: "$",
      taxPercent: 10,
      notes: "Net 14",
      items: [{ description: "Design", quantity: 3, unitPrice: 200 }],
    });
    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(1);
  });

  it("rejects missing party names or empty line items", async () => {
    await expect(
      generateInvoicePdf({
        businessName: "",
        businessEmail: "",
        clientName: "Acme",
        invoiceNumber: "1",
        issueDate: "",
        dueDate: "",
        currency: "$",
        taxPercent: 0,
        notes: "",
        items: [{ description: "Work", quantity: 1, unitPrice: 10 }],
      })
    ).rejects.toThrow();
  });
});
