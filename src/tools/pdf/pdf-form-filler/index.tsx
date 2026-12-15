import type { Tool } from "../../../core/types";
import { ExtraInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Inspect and fill text boxes, checkboxes, and dropdowns inside local fillable PDFs.",
  steps: [
    "Drop a fillable PDF (or click Try a sample form).",
    "Type values and toggle checkboxes.",
    "Click Apply and prepare PDF to save or flatten your completed form.",
  ],
  tips: [
    "Flattening converts form fields into static text so recipients cannot alter your answers.",
    "Non-fillable scanned PDFs need Image/PDF annotations instead.",
  ],
  goodToKnow: "All PDF reading and saving runs in memory on your computer.",
};

export function Component() {
  return (
    <ExtraInteractiveView
      toolId="pdf-form-filler"
      title="PDF Form Filler"
      description="Fill AcroForm text boxes and checkboxes inside local PDF forms and save or flatten."
    />
  );
}

export const tool: Tool = {
  id: "pdf-form-filler",
  name: "PDF Form Filler",
  category: "pdf",
  description:
    "Fill AcroForm text boxes and checkboxes inside local PDF forms and save or flatten.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf form", "fill pdf", "acroform", "flatten pdf", "application form"],
  guide: GUIDE,
  component: Component,
};
