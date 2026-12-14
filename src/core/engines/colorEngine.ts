export interface ParsedColor {
  r: number;
  g: number;
  b: number;
  hex: string;
  rgbCss: string;
  hsl: { h: number; s: number; l: number };
  hslCss: string;
  cmyk: { c: number; m: number; y: number; k: number };
  contrastOnWhite: number;
  contrastOnBlack: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const gray = Math.round(ln * 255);
    return [gray, gray, gray];
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return [
    Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hn) * 255),
    Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  ];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function parseColorString(input: string): ParsedColor {
  const raw = input.trim();
  if (!raw) {
    throw new Error("Please enter a color like #2F5BEA, rgb(47, 91, 234), or hsl(226, 82%, 55%).");
  }

  let r: number;
  let g: number;
  let b: number;

  const hexMatch = raw.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  const rgbMatch = raw.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i
  );
  const hslMatch = raw.match(
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%(?:\s*,\s*[\d.]+)?\s*\)$/i
  );

  if (hexMatch) {
    const digits = hexMatch[1];
    if (digits.length === 3) {
      r = parseInt(digits[0] + digits[0], 16);
      g = parseInt(digits[1] + digits[1], 16);
      b = parseInt(digits[2] + digits[2], 16);
    } else {
      r = parseInt(digits.slice(0, 2), 16);
      g = parseInt(digits.slice(2, 4), 16);
      b = parseInt(digits.slice(4, 6), 16);
    }
  } else if (rgbMatch) {
    r = clamp(Number(rgbMatch[1]), 0, 255);
    g = clamp(Number(rgbMatch[2]), 0, 255);
    b = clamp(Number(rgbMatch[3]), 0, 255);
  } else if (hslMatch) {
    [r, g, b] = hslToRgb(Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3]));
  } else {
    throw new Error(
      "Could not read that color. Try #2F5BEA, rgb(47, 91, 234), or hsl(226, 82%, 55%)."
    );
  }

  const toHex = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  const hsl = rgbToHsl(r, g, b);

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  const cmyk =
    k >= 1
      ? { c: 0, m: 0, y: 0, k: 100 }
      : {
          c: Math.round(((1 - rn - k) / (1 - k)) * 100),
          m: Math.round(((1 - gn - k) / (1 - k)) * 100),
          y: Math.round(((1 - bn - k) / (1 - k)) * 100),
          k: Math.round(k * 100),
        };

  const lum = relativeLuminance(r, g, b);
  const contrastOnWhite = (1.0 + 0.05) / (lum + 0.05);
  const contrastOnBlack = (lum + 0.05) / (0.0 + 0.05);

  return {
    r,
    g,
    b,
    hex,
    rgbCss: `rgb(${r}, ${g}, ${b})`,
    hsl,
    hslCss: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    cmyk,
    contrastOnWhite: Number(contrastOnWhite.toFixed(2)),
    contrastOnBlack: Number(contrastOnBlack.toFixed(2)),
  };
}

export interface GradientStop {
  color: string;
  position: number;
}

export function buildGradientCss(
  kind: "linear" | "radial" | "conic",
  angle: number,
  stops: GradientStop[]
): string {
  if (stops.length < 2) {
    throw new Error("Please include at least two color stops.");
  }
  const sortedStops = [...stops].sort((a, b) => a.position - b.position);
  const stopList = sortedStops
    .map((s) => `${s.color} ${clamp(Math.round(s.position), 0, 100)}%`)
    .join(", ");

  if (kind === "radial") {
    return `radial-gradient(circle at center, ${stopList})`;
  }
  if (kind === "conic") {
    return `conic-gradient(from ${Math.round(angle)}deg at center, ${stopList})`;
  }
  return `linear-gradient(${Math.round(angle)}deg, ${stopList})`;
}
