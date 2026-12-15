import { describe, expect, it } from "vitest";
import {
  computeBusinessDocTotals,
  formatBusinessDocText,
  renderBusinessDocumentPdf,
} from "../../../core/engines/businessEngine";
describe("receipt-generator", () => {
  it("computes subtotal/tax/total and generates valid PDF bytes", async () => {
    const items = [{ description: "Item A", qtyOrHours: 2, unitPriceOrRate: 50 }];
    const totals = computeBusinessDocTotals(items, 10, 8);
    expect(totals.subtotal).toBe(100);
    expect(totals.total).toBe(97.2);
    const payload = {
      kind: "receipt-generator" as const,
      docNumber: "1001",
      issueDate: "2026-03-15",
      fromName: "Shop",
      toName: "Client",
      currencySymbol: "$",
      items,
      discountPercent: 10,
      taxPercent: 8,
    };
    expect(formatBusinessDocText(payload)).toContain("#1001");
    const pdf = await renderBusinessDocumentPdf(payload);
    expect(String.fromCharCode(...pdf.subarray(0, 5))).toBe("%PDF-");
  });
  it("rejects empty line item lists cleanly", async () => {
    await expect(
      renderBusinessDocumentPdf({
        kind: "receipt-generator" as const,
        docNumber: "1",
        issueDate: "2026-03-15",
        fromName: "A",
        toName: "B",
        currencySymbol: "$",
        items: [],
      })
    ).rejects.toThrow();
  });
});
