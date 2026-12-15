import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type BusinessDocKind =
  | "bill-generator"
  | "credit-note"
  | "expense-report"
  | "invoice-hours"
  | "packing-slip"
  | "proforma-invoice"
  | "purchase-order"
  | "quote"
  | "receipt-generator";

export interface BusinessLineItem {
  description: string;
  qtyOrHours: number;
  unitPriceOrRate: number;
  categoryOrSku?: string;
}

export interface BusinessDocPayload {
  kind: BusinessDocKind;
  docNumber: string;
  issueDate: string;
  dueOrValidDate?: string;
  fromName: string;
  toName: string;
  currencySymbol: string;
  referenceNote?: string;
  items: BusinessLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  notes?: string;
}

export interface BusinessDocTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
  totalQtyOrHours: number;
}

export function computeBusinessDocTotals(
  items: BusinessLineItem[],
  discountPercent = 0,
  taxPercent = 0
): BusinessDocTotals {
  const safeDiscount = Math.max(
    0,
    Math.min(100, Number.isFinite(discountPercent) ? discountPercent : 0)
  );
  const safeTax = Math.max(0, Math.min(100, Number.isFinite(taxPercent) ? taxPercent : 0));
  let subtotal = 0;
  let totalQtyOrHours = 0;
  for (const item of items) {
    const q = Math.max(0, Number.isFinite(item.qtyOrHours) ? item.qtyOrHours : 0);
    const p = Math.max(0, Number.isFinite(item.unitPriceOrRate) ? item.unitPriceOrRate : 0);
    subtotal += q * p;
    totalQtyOrHours += q;
  }
  const discountAmount = (subtotal * safeDiscount) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (taxableAmount * safeTax) / 100;
  const total = taxableAmount + taxAmount;
  return {
    subtotal: Number(subtotal.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    taxableAmount: Number(taxableAmount.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    total: Number(total.toFixed(2)),
    totalQtyOrHours: Number(totalQtyOrHours.toFixed(2)),
  };
}

const DOC_TITLES: Record<BusinessDocKind, string> = {
  "bill-generator": "BILL",
  "credit-note": "CREDIT NOTE",
  "expense-report": "EXPENSE REPORT",
  "invoice-hours": "TIMESHEET INVOICE",
  "packing-slip": "PACKING SLIP",
  "proforma-invoice": "PROFORMA INVOICE",
  "purchase-order": "PURCHASE ORDER",
  quote: "PRICE QUOTE",
  "receipt-generator": "PAYMENT RECEIPT",
};

export function formatMoney(amount: number, symbol = "$"): string {
  return `${symbol}${amount.toFixed(2)}`;
}

export function formatBusinessDocText(doc: BusinessDocPayload): string {
  const isPacking = doc.kind === "packing-slip";
  const totals = computeBusinessDocTotals(doc.items, doc.discountPercent, doc.taxPercent);
  const header = DOC_TITLES[doc.kind];
  const lines = [
    `${header} #${doc.docNumber}`,
    `Date: ${doc.issueDate}${doc.dueOrValidDate ? ` | Due/Valid: ${doc.dueOrValidDate}` : ""}`,
    `From: ${doc.fromName}`,
    `${doc.kind === "purchase-order" ? "Vendor" : "To"}: ${doc.toName}`,
    ...(doc.referenceNote ? [`Reference: ${doc.referenceNote}`] : []),
    "",
    "Items:",
    ...doc.items.map((item, idx) =>
      isPacking
        ? `  ${idx + 1}. ${item.description}${item.categoryOrSku ? ` [${item.categoryOrSku}]` : ""} × ${item.qtyOrHours}`
        : `  ${idx + 1}. ${item.description} (${item.qtyOrHours} × ${formatMoney(item.unitPriceOrRate, doc.currencySymbol)}) = ${formatMoney(item.qtyOrHours * item.unitPriceOrRate, doc.currencySymbol)}`
    ),
    "",
  ];
  if (isPacking) {
    lines.push(`Total quantity: ${totals.totalQtyOrHours}`);
  } else {
    lines.push(`Subtotal: ${formatMoney(totals.subtotal, doc.currencySymbol)}`);
    if (totals.discountAmount > 0) {
      lines.push(
        `Discount (${doc.discountPercent}%): -${formatMoney(totals.discountAmount, doc.currencySymbol)}`
      );
    }
    if (totals.taxAmount > 0) {
      lines.push(`Tax (${doc.taxPercent}%): ${formatMoney(totals.taxAmount, doc.currencySymbol)}`);
    }
    lines.push(`Total: ${formatMoney(totals.total, doc.currencySymbol)}`);
  }
  if (doc.notes?.trim()) {
    lines.push("", `Notes: ${doc.notes.trim()}`);
  }
  return lines.join("\n");
}

function pdfAsciiSafe(str: string): string {
  return str.replace(/[^\x20-\x7e]/g, " ");
}

export async function renderBusinessDocumentPdf(doc: BusinessDocPayload): Promise<Uint8Array> {
  if (doc.items.length === 0) {
    throw new Error("Add at least one line item before creating a PDF.");
  }
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const isPacking = doc.kind === "packing-slip";
  const totals = computeBusinessDocTotals(doc.items, doc.discountPercent, doc.taxPercent);
  const ink = rgb(0.11, 0.11, 0.1);
  const muted = rgb(0.37, 0.37, 0.35);
  const accent = rgb(0.18, 0.36, 0.92);

  let y = 740;
  page.drawText(pdfAsciiSafe(DOC_TITLES[doc.kind]), {
    x: 48,
    y,
    size: 20,
    font: fontBold,
    color: accent,
  });
  page.drawText(pdfAsciiSafe(`#${doc.docNumber}`), {
    x: 460,
    y,
    size: 12,
    font: fontBold,
    color: ink,
  });

  y -= 28;
  page.drawText(pdfAsciiSafe(`Date: ${doc.issueDate}`), {
    x: 48,
    y,
    size: 10,
    font: fontRegular,
    color: muted,
  });
  if (doc.dueOrValidDate) {
    page.drawText(pdfAsciiSafe(`Valid / Due: ${doc.dueOrValidDate}`), {
      x: 240,
      y,
      size: 10,
      font: fontRegular,
      color: muted,
    });
  }

  y -= 28;
  page.drawText(pdfAsciiSafe(`From: ${doc.fromName}`), {
    x: 48,
    y,
    size: 11,
    font: fontBold,
    color: ink,
  });
  page.drawText(pdfAsciiSafe(`To: ${doc.toName}`), {
    x: 320,
    y,
    size: 11,
    font: fontBold,
    color: ink,
  });

  if (doc.referenceNote) {
    y -= 20;
    page.drawText(pdfAsciiSafe(doc.referenceNote), {
      x: 48,
      y,
      size: 10,
      font: fontRegular,
      color: muted,
    });
  }

  y -= 30;
  page.drawRectangle({ x: 48, y: y - 4, width: 516, height: 22, color: rgb(0.95, 0.95, 0.93) });
  page.drawText("Description", { x: 56, y: y + 3, size: 10, font: fontBold, color: ink });
  page.drawText(doc.kind === "invoice-hours" ? "Hours" : "Qty", {
    x: 350,
    y: y + 3,
    size: 10,
    font: fontBold,
    color: ink,
  });
  if (!isPacking) {
    page.drawText(doc.kind === "invoice-hours" ? "Rate" : "Price", {
      x: 420,
      y: y + 3,
      size: 10,
      font: fontBold,
      color: ink,
    });
    page.drawText("Amount", { x: 495, y: y + 3, size: 10, font: fontBold, color: ink });
  }

  y -= 22;
  for (const item of doc.items.slice(0, 22)) {
    const lineAmt = item.qtyOrHours * item.unitPriceOrRate;
    page.drawText(pdfAsciiSafe(item.description).slice(0, 48), {
      x: 56,
      y,
      size: 10,
      font: fontRegular,
      color: ink,
    });
    page.drawText(String(item.qtyOrHours), { x: 350, y, size: 10, font: fontRegular, color: ink });
    if (!isPacking) {
      page.drawText(pdfAsciiSafe(formatMoney(item.unitPriceOrRate, doc.currencySymbol)), {
        x: 420,
        y,
        size: 10,
        font: fontRegular,
        color: ink,
      });
      page.drawText(pdfAsciiSafe(formatMoney(lineAmt, doc.currencySymbol)), {
        x: 495,
        y,
        size: 10,
        font: fontRegular,
        color: ink,
      });
    }
    y -= 20;
  }

  y -= 16;
  if (isPacking) {
    page.drawText(`Total units packed: ${totals.totalQtyOrHours}`, {
      x: 350,
      y,
      size: 12,
      font: fontBold,
      color: ink,
    });
  } else {
    page.drawText(`Subtotal: ${pdfAsciiSafe(formatMoney(totals.subtotal, doc.currencySymbol))}`, {
      x: 390,
      y,
      size: 10,
      font: fontRegular,
      color: muted,
    });
    if (totals.discountAmount > 0) {
      y -= 16;
      page.drawText(
        `Discount: -${pdfAsciiSafe(formatMoney(totals.discountAmount, doc.currencySymbol))}`,
        { x: 390, y, size: 10, font: fontRegular, color: muted }
      );
    }
    if (totals.taxAmount > 0) {
      y -= 16;
      page.drawText(`Tax: ${pdfAsciiSafe(formatMoney(totals.taxAmount, doc.currencySymbol))}`, {
        x: 390,
        y,
        size: 10,
        font: fontRegular,
        color: muted,
      });
    }
    y -= 20;
    page.drawText(`Total: ${pdfAsciiSafe(formatMoney(totals.total, doc.currencySymbol))}`, {
      x: 390,
      y,
      size: 13,
      font: fontBold,
      color: ink,
    });
  }

  if (doc.notes?.trim()) {
    y -= 34;
    page.drawText(pdfAsciiSafe(`Notes: ${doc.notes.trim().slice(0, 95)}`), {
      x: 48,
      y: Math.max(48, y),
      size: 9.5,
      font: fontRegular,
      color: muted,
    });
  }

  return pdfDoc.save();
}

// ---------- Business & Marketing Calculators ----------

export function calculateBreakEven(
  fixedCosts: number,
  unitPrice: number,
  unitVariableCost: number
) {
  if (fixedCosts < 0 || unitPrice <= 0 || unitVariableCost < 0) {
    throw new Error("Costs cannot be negative and selling price must be positive.");
  }
  const contributionMargin = unitPrice - unitVariableCost;
  if (contributionMargin <= 0) {
    throw new Error("Selling price must be higher than variable cost per unit to break even.");
  }
  const breakEvenUnits = Math.ceil(fixedCosts / contributionMargin);
  const exactUnits = Number((fixedCosts / contributionMargin).toFixed(2));
  const breakEvenRevenue = Number((exactUnits * unitPrice).toFixed(2));
  const marginRatioPercent = Number(((contributionMargin / unitPrice) * 100).toFixed(2));
  return {
    breakEvenUnits,
    exactUnits,
    breakEvenRevenue,
    contributionMargin: Number(contributionMargin.toFixed(2)),
    marginRatioPercent,
  };
}

export function calculateCommission(salesAmount: number, ratePercent: number, basePay = 0) {
  if (salesAmount < 0 || ratePercent < 0 || basePay < 0) {
    throw new Error("Sales, rate, and base pay cannot be negative.");
  }
  const commission = Number(((salesAmount * ratePercent) / 100).toFixed(2));
  const totalPay = Number((basePay + commission).toFixed(2));
  return { commission, totalPay };
}

export function calculateConversionRate(conversions: number, visitors: number) {
  if (conversions < 0 || visitors <= 0) {
    throw new Error("Visitors must be greater than zero.");
  }
  const ratePercent = Number(((conversions / visitors) * 100).toFixed(2));
  return {
    ratePercent,
    visitorsPerConversion: conversions > 0 ? Number((visitors / conversions).toFixed(1)) : 0,
  };
}

export function calculateCpc(adSpend: number, clicks: number) {
  if (adSpend < 0 || clicks <= 0) throw new Error("Clicks must be greater than zero.");
  return {
    cpc: Number((adSpend / clicks).toFixed(4)),
    clicksPerUnit: Number((clicks / Math.max(adSpend, 0.01)).toFixed(2)),
  };
}

export function calculateCpm(adSpend: number, impressions: number) {
  if (adSpend < 0 || impressions <= 0) throw new Error("Impressions must be greater than zero.");
  return { cpm: Number(((adSpend / impressions) * 1000).toFixed(2)) };
}

export function calculateCtr(clicks: number, impressions: number) {
  if (clicks < 0 || impressions <= 0) throw new Error("Impressions must be greater than zero.");
  return { ctrPercent: Number(((clicks / impressions) * 100).toFixed(2)) };
}

export function calculateDiscountPrice(
  originalPrice: number,
  discountPercent: number,
  extraDiscountPercent = 0,
  taxPercent = 0
) {
  if (
    originalPrice < 0 ||
    discountPercent < 0 ||
    discountPercent > 100 ||
    extraDiscountPercent < 0 ||
    extraDiscountPercent > 100 ||
    taxPercent < 0
  ) {
    throw new Error("Enter valid non-negative prices and discount percentages (0–100%).");
  }
  const afterFirst = originalPrice * (1 - discountPercent / 100);
  const discounted = afterFirst * (1 - extraDiscountPercent / 100);
  const totalSavings = originalPrice - discounted;
  const finalWithTax = discounted * (1 + taxPercent / 100);
  return {
    discountedPrice: Number(discounted.toFixed(2)),
    totalSavings: Number(totalSavings.toFixed(2)),
    finalWithTax: Number(finalWithTax.toFixed(2)),
  };
}

export function calculateMarginFromCostAndPrice(cost: number, revenue: number) {
  if (cost < 0 || revenue <= 0) throw new Error("Revenue must be positive and cost non-negative.");
  const profit = revenue - cost;
  const grossMarginPercent = Number(((profit / revenue) * 100).toFixed(2));
  const markupPercent = cost > 0 ? Number(((profit / cost) * 100).toFixed(2)) : 0;
  return { profit: Number(profit.toFixed(2)), grossMarginPercent, markupPercent };
}

export function calculatePriceFromMarkup(cost: number, markupPercent: number) {
  if (cost < 0 || markupPercent < 0)
    throw new Error("Cost and markup percentage cannot be negative.");
  const sellingPrice = cost * (1 + markupPercent / 100);
  const profit = sellingPrice - cost;
  const grossMarginPercent =
    sellingPrice > 0 ? Number(((profit / sellingPrice) * 100).toFixed(2)) : 0;
  return {
    sellingPrice: Number(sellingPrice.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    grossMarginPercent,
  };
}

export function calculateNetProfitMargin(revenue: number, cogs: number, operatingExpenses: number) {
  if (revenue <= 0 || cogs < 0 || operatingExpenses < 0) {
    throw new Error("Revenue must be positive and costs cannot be negative.");
  }
  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - operatingExpenses;
  return {
    grossProfit: Number(grossProfit.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    grossMarginPercent: Number(((grossProfit / revenue) * 100).toFixed(2)),
    netMarginPercent: Number(((netProfit / revenue) * 100).toFixed(2)),
  };
}

export function calculateRevenueProjection(
  units: number,
  unitPrice: number,
  refundRatePercent = 0
) {
  if (units < 0 || unitPrice < 0 || refundRatePercent < 0 || refundRatePercent > 100) {
    throw new Error("Enter valid non-negative units, price, and refund rate (0–100%).");
  }
  const gross = units * unitPrice;
  const refunds = (gross * refundRatePercent) / 100;
  const net = gross - refunds;
  return {
    grossRevenue: Number(gross.toFixed(2)),
    refundAmount: Number(refunds.toFixed(2)),
    netRevenue: Number(net.toFixed(2)),
    annualizedMonthlyRate: Number((net * 12).toFixed(2)),
  };
}

export function calculateRoas(adRevenue: number, adSpend: number) {
  if (adRevenue < 0 || adSpend <= 0) throw new Error("Ad spend must be greater than zero.");
  const ratio = Number((adRevenue / adSpend).toFixed(2));
  const percent = Number(((adRevenue / adSpend) * 100).toFixed(1));
  const netAfterSpend = Number((adRevenue - adSpend).toFixed(2));
  return { ratio, percent, netAfterSpend };
}
