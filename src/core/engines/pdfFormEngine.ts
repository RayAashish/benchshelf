import { PDFCheckBox, PDFDocument, PDFDropdown, PDFRadioGroup, PDFTextField } from "pdf-lib";

export interface PdfFormFieldDescriptor {
  name: string;
  kind: "text" | "checkbox" | "dropdown" | "radio";
  value: string | boolean;
  options?: string[];
}

export async function inspectPdfFormFields(bytes: Uint8Array): Promise<PdfFormFieldDescriptor[]> {
  if (bytes.byteLength === 0) throw new Error("That file is empty.");
  let pdfDoc: PDFDocument;
  try {
    pdfDoc = await PDFDocument.load(bytes);
  } catch {
    throw new Error("That file does not look like a readable PDF document.");
  }

  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const out: PdfFormFieldDescriptor[] = [];

  for (const field of fields) {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      out.push({ name, kind: "text", value: field.getText() ?? "" });
    } else if (field instanceof PDFCheckBox) {
      out.push({ name, kind: "checkbox", value: field.isChecked() });
    } else if (field instanceof PDFDropdown) {
      out.push({
        name,
        kind: "dropdown",
        value: field.getSelected()[0] ?? "",
        options: field.getOptions(),
      });
    } else if (field instanceof PDFRadioGroup) {
      out.push({
        name,
        kind: "radio",
        value: field.getSelected() ?? "",
        options: field.getOptions(),
      });
    }
  }
  return out;
}

export async function fillPdfFormFields(
  bytes: Uint8Array,
  values: Record<string, string | boolean>,
  flatten = false
): Promise<{ bytes: Uint8Array; filledCount: number }> {
  if (bytes.byteLength === 0) throw new Error("That file is empty.");
  let pdfDoc: PDFDocument;
  try {
    pdfDoc = await PDFDocument.load(bytes);
  } catch {
    throw new Error("That file does not look like a readable PDF document.");
  }

  const form = pdfDoc.getForm();
  const fields = form.getFields();
  let filledCount = 0;

  for (const field of fields) {
    const name = field.getName();
    if (!(name in values)) continue;
    const val = values[name];
    if (field instanceof PDFTextField) {
      field.setText(String(val ?? ""));
      filledCount++;
    } else if (field instanceof PDFCheckBox) {
      if (val) field.check();
      else field.uncheck();
      filledCount++;
    } else if (field instanceof PDFDropdown) {
      if (typeof val === "string" && val) field.select(val);
      filledCount++;
    } else if (field instanceof PDFRadioGroup) {
      if (typeof val === "string" && val) field.select(val);
      filledCount++;
    }
  }

  if (flatten && fields.length > 0) {
    form.flatten();
  }

  const outBytes = await pdfDoc.save();
  return { bytes: outBytes, filledCount };
}

export async function createSampleFillableFormPdf(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  page.drawText("Benchshelf Sample Form", { x: 50, y: 730, size: 18 });
  const form = pdfDoc.getForm();
  page.drawText("Full Name:", { x: 50, y: 685, size: 12 });
  const nameField = form.createTextField("full_name");
  nameField.setText("");
  nameField.addToPage(page, { x: 150, y: 678, width: 250, height: 22 });

  page.drawText("Email:", { x: 50, y: 645, size: 12 });
  const emailField = form.createTextField("email");
  emailField.addToPage(page, { x: 150, y: 638, width: 250, height: 22 });

  page.drawText("Agree to local-only terms:", { x: 50, y: 605, size: 12 });
  const agreeBox = form.createCheckBox("agree_terms");
  agreeBox.addToPage(page, { x: 220, y: 600, width: 16, height: 16 });

  return pdfDoc.save();
}
