import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceInput {
  businessName: string;
  businessEmail: string;
  clientName: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  taxPercent: number;
  notes: string;
  items: InvoiceLineItem[];
}

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  total: number;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxPercent: number
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
    0
  );
  const safeTax = Math.max(0, taxPercent);
  const taxAmount = (subtotal * safeTax) / 100;
  return {
    subtotal,
    taxAmount,
    total: subtotal + taxAmount,
  };
}

export async function generateInvoicePdf(input: InvoiceInput): Promise<Uint8Array> {
  if (!input.businessName.trim() || !input.clientName.trim()) {
    throw new Error("Please enter both your name/business and the client name.");
  }
  if (input.items.length === 0) {
    throw new Error("Please add at least one line item.");
  }

  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const ink = rgb(0.11, 0.11, 0.1);
  const muted = rgb(0.37, 0.37, 0.35);
  const accent = rgb(0.18, 0.36, 0.92);
  const lineColor = rgb(0.88, 0.87, 0.84);

  let y = 735;
  page.drawText("INVOICE", { x: 52, y, size: 22, font: fontBold, color: accent });
  page.drawText(`#${input.invoiceNumber || "001"}`, {
    x: 470,
    y,
    size: 14,
    font: fontBold,
    color: ink,
  });

  y -= 28;
  page.drawText(input.businessName, { x: 52, y, size: 12, font: fontBold, color: ink });
  if (input.businessEmail) {
    y -= 16;
    page.drawText(input.businessEmail, { x: 52, y, size: 10, font: fontRegular, color: muted });
  }

  let metaY = 707;
  page.drawText(`Issue date: ${input.issueDate || "-"}`, {
    x: 390,
    y: metaY,
    size: 10,
    font: fontRegular,
    color: muted,
  });
  metaY -= 15;
  page.drawText(`Due date: ${input.dueDate || "-"}`, {
    x: 390,
    y: metaY,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  y -= 34;
  page.drawText("BILL TO", { x: 52, y, size: 9, font: fontBold, color: muted });
  y -= 16;
  page.drawText(input.clientName, { x: 52, y, size: 12, font: fontBold, color: ink });

  y -= 34;
  page.drawLine({ start: { x: 52, y }, end: { x: 560, y }, thickness: 1, color: lineColor });
  y -= 18;
  page.drawText("Description", { x: 52, y, size: 10, font: fontBold, color: muted });
  page.drawText("Qty", { x: 365, y, size: 10, font: fontBold, color: muted });
  page.drawText("Price", { x: 425, y, size: 10, font: fontBold, color: muted });
  page.drawText("Amount", { x: 498, y, size: 10, font: fontBold, color: muted });
  y -= 10;
  page.drawLine({ start: { x: 52, y }, end: { x: 560, y }, thickness: 1, color: lineColor });

  const sym = input.currency || "$";
  for (const item of input.items) {
    y -= 22;
    const amount = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
    page.drawText((item.description || "Item").slice(0, 48), {
      x: 52,
      y,
      size: 10.5,
      font: fontRegular,
      color: ink,
    });
    page.drawText(String(item.quantity), {
      x: 365,
      y,
      size: 10.5,
      font: fontRegular,
      color: ink,
    });
    page.drawText(`${sym}${item.unitPrice.toFixed(2)}`, {
      x: 425,
      y,
      size: 10.5,
      font: fontRegular,
      color: ink,
    });
    page.drawText(`${sym}${amount.toFixed(2)}`, {
      x: 498,
      y,
      size: 10.5,
      font: fontBold,
      color: ink,
    });
  }

  const totals = calculateInvoiceTotals(input.items, input.taxPercent);
  y -= 24;
  page.drawLine({ start: { x: 340, y }, end: { x: 560, y }, thickness: 1, color: lineColor });
  y -= 20;
  page.drawText("Subtotal", { x: 365, y, size: 10.5, font: fontRegular, color: muted });
  page.drawText(`${sym}${totals.subtotal.toFixed(2)}`, {
    x: 498,
    y,
    size: 10.5,
    font: fontRegular,
    color: ink,
  });

  if (input.taxPercent > 0) {
    y -= 18;
    page.drawText(`Tax (${input.taxPercent}%)`, {
      x: 365,
      y,
      size: 10.5,
      font: fontRegular,
      color: muted,
    });
    page.drawText(`${sym}${totals.taxAmount.toFixed(2)}`, {
      x: 498,
      y,
      size: 10.5,
      font: fontRegular,
      color: ink,
    });
  }

  y -= 22;
  page.drawText("Total", { x: 365, y, size: 12, font: fontBold, color: ink });
  page.drawText(`${sym}${totals.total.toFixed(2)}`, {
    x: 498,
    y,
    size: 12,
    font: fontBold,
    color: accent,
  });

  if (input.notes.trim()) {
    y -= 42;
    page.drawText("NOTES", { x: 52, y, size: 9, font: fontBold, color: muted });
    y -= 15;
    page.drawText(input.notes.trim().slice(0, 220), {
      x: 52,
      y,
      size: 10,
      font: fontRegular,
      color: muted,
    });
  }

  return new Uint8Array(await doc.save({ useObjectStreams: true }));
}

export interface ResumeExperience {
  role: string;
  company: string;
  period: string;
  highlights: string;
}

export interface ResumeInput {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string;
  education: string;
  experiences: ResumeExperience[];
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ` ${w}`;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function generateResumePdf(input: ResumeInput): Promise<Uint8Array> {
  if (!input.fullName.trim()) {
    throw new Error("Please enter your full name.");
  }

  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const ink = rgb(0.11, 0.11, 0.1);
  const muted = rgb(0.37, 0.37, 0.35);
  const rule = rgb(0.85, 0.84, 0.8);

  let y = 740;
  page.drawText(input.fullName, { x: 52, y, size: 22, font: fontBold, color: ink });
  if (input.headline.trim()) {
    y -= 20;
    page.drawText(input.headline.trim(), { x: 52, y, size: 12, font: fontRegular, color: muted });
  }

  const contact = [input.email, input.phone, input.location].filter((s) => s.trim()).join("  |  ");
  if (contact) {
    y -= 17;
    page.drawText(contact, { x: 52, y, size: 10, font: fontRegular, color: muted });
  }

  const drawSectionHeading = (label: string) => {
    y -= 24;
    page.drawText(label.toUpperCase(), { x: 52, y, size: 9.5, font: fontBold, color: muted });
    y -= 6;
    page.drawLine({ start: { x: 52, y }, end: { x: 560, y }, thickness: 1, color: rule });
    y -= 16;
  };

  if (input.summary.trim()) {
    drawSectionHeading("Summary");
    for (const line of wrapText(input.summary, 84)) {
      page.drawText(line, { x: 52, y, size: 10.5, font: fontRegular, color: ink });
      y -= 14;
    }
  }

  if (input.experiences.length > 0) {
    drawSectionHeading("Experience");
    for (const exp of input.experiences) {
      if (y < 90) break;
      const header = [exp.role, exp.company].filter((s) => s.trim()).join(" — ");
      if (header) {
        page.drawText(header, { x: 52, y, size: 11, font: fontBold, color: ink });
        if (exp.period.trim()) {
          page.drawText(exp.period.trim(), {
            x: 430,
            y,
            size: 10,
            font: fontRegular,
            color: muted,
          });
        }
        y -= 15;
      }
      for (const bulletLine of exp.highlights.split(/\r?\n/).filter((l) => l.trim())) {
        for (const wrapped of wrapText(`• ${bulletLine.replace(/^[-•]\s*/, "")}`, 82)) {
          if (y < 70) break;
          page.drawText(wrapped, { x: 58, y, size: 10, font: fontRegular, color: ink });
          y -= 13.5;
        }
      }
      y -= 6;
    }
  }

  if (input.education.trim() && y > 90) {
    drawSectionHeading("Education");
    for (const line of wrapText(input.education, 84)) {
      page.drawText(line, { x: 52, y, size: 10.5, font: fontRegular, color: ink });
      y -= 14;
    }
  }

  if (input.skills.trim() && y > 80) {
    drawSectionHeading("Skills");
    for (const line of wrapText(input.skills, 84)) {
      page.drawText(line, { x: 52, y, size: 10.5, font: fontRegular, color: ink });
      y -= 14;
    }
  }

  return new Uint8Array(await doc.save({ useObjectStreams: true }));
}
