export interface PassportPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  unit: "px" | "mm" | "in";
  dpi: number;
  suggestedBg: string;
  summary: string;
  sourceNote: string;
}

/**
 * Editable static presets verified at development time (no runtime lookups).
 * Always remind users to verify the exact current specifications on their form.
 */
export const PASSPORT_PRESETS: PassportPreset[] = [
  {
    id: "us-2x2",
    label: "US Passport / Visa (2×2 in)",
    width: 2,
    height: 2,
    unit: "in",
    dpi: 300,
    suggestedBg: "#FFFFFF",
    summary: "600 × 600 px at 300 DPI (2 × 2 inches, square)",
    sourceNote: "Verified against U.S. Department of State guidelines (travel.state.gov)",
  },
  {
    id: "uk-digital",
    label: "UK Digital Passport (600×750 px)",
    width: 600,
    height: 750,
    unit: "px",
    dpi: 300,
    suggestedBg: "#F3F3F1",
    summary: "600 × 750 px minimum (4:5 portrait ratio, light neutral background)",
    sourceNote: "Verified against GOV.UK digital passport photo rules (gov.uk)",
  },
  {
    id: "uk-eu-35x45",
    label: "UK / EU / Schengen Print (35×45 mm)",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    suggestedBg: "#F5F5F4",
    summary: "413 × 531 px at 300 DPI (35 × 45 mm)",
    sourceNote: "Verified against GOV.UK paper specs and ICAO 9303 guidelines",
  },
  {
    id: "canada-50x70",
    label: "Canada Passport Print (50×70 mm)",
    width: 50,
    height: 70,
    unit: "mm",
    dpi: 300,
    suggestedBg: "#FFFFFF",
    summary: "591 × 827 px at 300 DPI (50 × 70 mm)",
    sourceNote: "Verified against IRCC Canada passport photo specs (canada.ca)",
  },
  {
    id: "india-2x2",
    label: "India Passport / Visa (2×2 in)",
    width: 2,
    height: 2,
    unit: "in",
    dpi: 300,
    suggestedBg: "#FFFFFF",
    summary: "600 × 600 px at 300 DPI (plain white background)",
    sourceNote: "Verified against Passport Seva / VFS guidelines (passportindia.gov.in)",
  },
  {
    id: "custom",
    label: "Custom size",
    width: 400,
    height: 500,
    unit: "px",
    dpi: 300,
    suggestedBg: "#FFFFFF",
    summary: "Enter any exact width, height, and DPI",
    sourceNote: "Custom preset — match your portal's exact rules",
  },
];

export const PASSPORT_REMINDER = "Always check the exact rules on your form.";
