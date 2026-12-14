export type UnitCategory =
  "length" | "weight" | "temperature" | "area" | "volume" | "speed" | "data";

export interface UnitDefinition {
  id: string;
  label: string;
  /** Factor to convert 1 unit into category's base unit */
  toBase: number;
}

export const UNIT_DEFINITIONS: Record<Exclude<UnitCategory, "temperature">, UnitDefinition[]> = {
  length: [
    { id: "m", label: "Meters (m)", toBase: 1 },
    { id: "km", label: "Kilometers (km)", toBase: 1000 },
    { id: "cm", label: "Centimeters (cm)", toBase: 0.01 },
    { id: "mm", label: "Millimeters (mm)", toBase: 0.001 },
    { id: "mi", label: "Miles (mi)", toBase: 1609.344 },
    { id: "yd", label: "Yards (yd)", toBase: 0.9144 },
    { id: "ft", label: "Feet (ft)", toBase: 0.3048 },
    { id: "in", label: "Inches (in)", toBase: 0.0254 },
  ],
  weight: [
    { id: "kg", label: "Kilograms (kg)", toBase: 1 },
    { id: "g", label: "Grams (g)", toBase: 0.001 },
    { id: "mg", label: "Milligrams (mg)", toBase: 0.000001 },
    { id: "lb", label: "Pounds (lb)", toBase: 0.45359237 },
    { id: "oz", label: "Ounces (oz)", toBase: 0.028349523125 },
  ],
  area: [
    { id: "sqm", label: "Square meters (m²)", toBase: 1 },
    { id: "sqkm", label: "Square kilometers (km²)", toBase: 1_000_000 },
    { id: "sqft", label: "Square feet (ft²)", toBase: 0.09290304 },
    { id: "acre", label: "Acres", toBase: 4046.8564224 },
    { id: "hectare", label: "Hectares", toBase: 10_000 },
  ],
  volume: [
    { id: "l", label: "Liters (L)", toBase: 1 },
    { id: "ml", label: "Milliliters (mL)", toBase: 0.001 },
    { id: "gal", label: "US Gallons (gal)", toBase: 3.785411784 },
    { id: "cup", label: "US Cups", toBase: 0.2365882365 },
    { id: "floz", label: "Fluid Ounces (fl oz)", toBase: 0.0295735295625 },
  ],
  speed: [
    { id: "mps", label: "Meters / sec (m/s)", toBase: 1 },
    { id: "kph", label: "Kilometers / hour (km/h)", toBase: 1 / 3.6 },
    { id: "mph", label: "Miles / hour (mph)", toBase: 0.44704 },
    { id: "knot", label: "Knots (kn)", toBase: 0.5144444444 },
  ],
  data: [
    { id: "b", label: "Bytes (B)", toBase: 1 },
    { id: "kb", label: "Kilobytes (KB)", toBase: 1024 },
    { id: "mb", label: "Megabytes (MB)", toBase: 1024 ** 2 },
    { id: "gb", label: "Gigabytes (GB)", toBase: 1024 ** 3 },
    { id: "tb", label: "Terabytes (TB)", toBase: 1024 ** 4 },
  ],
};

export const TEMPERATURE_UNITS = [
  { id: "c", label: "Celsius (°C)" },
  { id: "f", label: "Fahrenheit (°F)" },
  { id: "k", label: "Kelvin (K)" },
];

export function convertUnitValue(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string
): number {
  if (!Number.isFinite(value)) {
    throw new Error("Please enter a valid number.");
  }

  if (category === "temperature") {
    let celsius: number;
    if (fromId === "c") celsius = value;
    else if (fromId === "f") celsius = ((value - 32) * 5) / 9;
    else if (fromId === "k") celsius = value - 273.15;
    else throw new Error("Unknown temperature unit.");

    if (toId === "c") return celsius;
    if (toId === "f") return (celsius * 9) / 5 + 32;
    if (toId === "k") return celsius + 273.15;
    throw new Error("Unknown temperature unit.");
  }

  const list = UNIT_DEFINITIONS[category];
  const fromUnit = list.find((u) => u.id === fromId);
  const toUnit = list.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) {
    throw new Error("Please pick valid units to convert between.");
  }
  const baseValue = value * fromUnit.toBase;
  return baseValue / toUnit.toBase;
}

export type PercentageMode = "percent-of" | "what-percent" | "percent-change";

export function calculatePercentage(
  mode: PercentageMode,
  a: number,
  b: number
): { result: number; summary: string } {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error("Please enter valid numbers.");
  }

  switch (mode) {
    case "percent-of": {
      const result = (a / 100) * b;
      return { result, summary: `${a}% of ${b} is ${formatNumber(result)}` };
    }
    case "what-percent": {
      if (b === 0) throw new Error("The total value cannot be zero.");
      const result = (a / b) * 100;
      return { result, summary: `${a} is ${formatNumber(result)}% of ${b}` };
    }
    case "percent-change": {
      if (a === 0) throw new Error("The starting value cannot be zero.");
      const result = ((b - a) / Math.abs(a)) * 100;
      const direction = result >= 0 ? "increase" : "decrease";
      return {
        result,
        summary: `${formatNumber(Math.abs(result))}% ${direction} from ${a} to ${b}`,
      };
    }
  }
}

export interface EmiResult {
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  months: number;
}

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  months: number
): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error("Loan amount must be greater than zero.");
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new Error("Interest rate cannot be negative.");
  }
  if (!Number.isFinite(months) || months < 1) {
    throw new Error("Loan duration must be at least 1 month.");
  }

  const n = Math.round(months);
  if (annualRatePercent === 0) {
    const monthlyEmi = principal / n;
    return {
      monthlyEmi,
      totalPayment: principal,
      totalInterest: 0,
      months: n,
    };
  }

  const r = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + r, n);
  const monthlyEmi = (principal * r * factor) / (factor - 1);
  const totalPayment = monthlyEmi * n;
  const totalInterest = totalPayment - principal;

  return {
    monthlyEmi,
    totalPayment,
    totalInterest,
    months: n,
  };
}

export function formatNumber(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) return "0";
  return Number(value.toFixed(maxDecimals)).toString();
}
