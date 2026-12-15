import { parseColorString } from "./colorEngine";

export type SvgSafetyIssue = {
  reason: string;
};

export interface ContrastCheckResult {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  fgHex: string;
  bgHex: string;
}

export function checkWcagContrast(fgInput: string, bgInput: string): ContrastCheckResult {
  const fg = parseColorString(fgInput);
  const bg = parseColorString(bgInput);
  const lum = (r: number, g: number, b: number) => {
    const channel = (v: number) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const l1 = lum(fg.r, fg.g, fg.b);
  const l2 = lum(bg.r, bg.g, bg.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    fgHex: fg.hex,
    bgHex: bg.hex,
  };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lit = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lit, 1 - lit);
  const f = (n: number) =>
    Math.round((lit - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))) * 255);
  return `#${[f(0), f(8), f(4)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export type PaletteHarmony =
  "tailwind-scale" | "analogous" | "complementary" | "split" | "triadic" | "monochromatic";

export interface PaletteSwatchResult {
  name: string;
  hex: string;
}

export function generateColorPalette(
  baseInput: string,
  harmony: PaletteHarmony
): { swatches: PaletteSwatchResult[]; cssVariables: string } {
  const parsed = parseColorString(baseInput);
  const { h, s, l } = parsed.hsl;
  let swatches: PaletteSwatchResult[] = [];

  switch (harmony) {
    case "complementary":
      swatches = [
        { name: "Base", hex: parsed.hex },
        { name: "Base Tint", hex: hslToHex(h, Math.max(15, s - 10), Math.min(92, l + 24)) },
        { name: "Neutral", hex: hslToHex(h, Math.min(18, s), 50) },
        { name: "Complement Shade", hex: hslToHex(h + 180, s, Math.max(16, l - 16)) },
        { name: "Complement", hex: hslToHex(h + 180, s, l) },
      ];
      break;
    case "analogous":
      swatches = [-40, -20, 0, 20, 40].map((delta, i) => ({
        name: `Step ${i + 1}`,
        hex: hslToHex(h + delta, s, l),
      }));
      break;
    case "split":
      swatches = [
        { name: "Base", hex: parsed.hex },
        { name: "Base Light", hex: hslToHex(h, s, Math.min(88, l + 18)) },
        { name: "Split Left", hex: hslToHex(h + 150, s, l) },
        { name: "Split Right", hex: hslToHex(h + 210, s, l) },
        { name: "Deep Accent", hex: hslToHex(h + 180, Math.min(95, s + 5), Math.max(18, l - 22)) },
      ];
      break;
    case "triadic":
      swatches = [
        { name: "Primary", hex: parsed.hex },
        { name: "Primary Light", hex: hslToHex(h, Math.max(18, s - 8), Math.min(90, l + 20)) },
        { name: "Triad 2", hex: hslToHex(h + 120, s, l) },
        { name: "Triad 3", hex: hslToHex(h + 240, s, l) },
        { name: "Dark Surface", hex: hslToHex(h + 240, Math.min(40, s), 18) },
      ];
      break;
    case "monochromatic":
      swatches = [92, 76, 56, 38, 22].map((lum, i) => ({
        name: `Tone ${i + 1}`,
        hex: hslToHex(h, s, lum),
      }));
      break;
    case "tailwind-scale": {
      const steps = [
        { name: "50", lum: 96, satScale: 0.55 },
        { name: "100", lum: 91, satScale: 0.7 },
        { name: "200", lum: 82, satScale: 0.8 },
        { name: "300", lum: 70, satScale: 0.9 },
        { name: "400", lum: 58, satScale: 0.95 },
        { name: "500", lum: Math.max(38, Math.min(55, l)), satScale: 1 },
        { name: "600", lum: 40, satScale: 1 },
        { name: "700", lum: 32, satScale: 0.96 },
        { name: "800", lum: 24, satScale: 0.92 },
        { name: "900", lum: 16, satScale: 0.88 },
      ];
      swatches = steps.map((st) => ({
        name: st.name,
        hex: hslToHex(h, Math.round(s * st.satScale), st.lum),
      }));
      break;
    }
  }

  const cssVariables = `:root {\n${swatches
    .map((sw) => `  --color-${sw.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}: ${sw.hex};`)
    .join("\n")}\n}`;

  return { swatches, cssVariables };
}

export function buildBorderRadiusCss(
  tl: number,
  tr: number,
  br: number,
  bl: number,
  unit: "px" | "%" | "rem" = "px"
): { value: string; css: string } {
  const safe = (v: number) => `${Math.max(0, Number(v.toFixed(2)))}${unit}`;
  const value =
    tl === tr && tr === br && br === bl
      ? safe(tl)
      : `${safe(tl)} ${safe(tr)} ${safe(br)} ${safe(bl)}`;
  return {
    value,
    css: `border-radius: ${value};`,
  };
}

export interface ShadowLayerSpec {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset?: boolean;
}

export function buildBoxShadowCss(layers: ShadowLayerSpec[]): { value: string; css: string } {
  const validLayers =
    layers.length > 0
      ? layers
      : [{ offsetX: 0, offsetY: 12, blur: 28, spread: -4, color: "#1B1B1A", opacity: 0.16 }];
  const value = validLayers
    .map((layer) => {
      const rgb = parseColorString(layer.color);
      const alpha = Math.max(0, Math.min(1, layer.opacity));
      const rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(alpha.toFixed(2))})`;
      return `${layer.inset ? "inset " : ""}${Math.round(layer.offsetX)}px ${Math.round(layer.offsetY)}px ${Math.round(Math.max(0, layer.blur))}px ${Math.round(layer.spread)}px ${rgba}`;
    })
    .join(", ");
  return { value, css: `box-shadow: ${value};` };
}

export function buildTextShadowCss(opts: {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
  opacity: number;
}): { value: string; css: string } {
  const rgb = parseColorString(opts.color);
  const alpha = Math.max(0, Math.min(1, opts.opacity));
  const value = `${Math.round(opts.offsetX)}px ${Math.round(opts.offsetY)}px ${Math.round(Math.max(0, opts.blur))}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(alpha.toFixed(2))})`;
  return { value, css: `text-shadow: ${value};` };
}

export function buildGlassmorphismCss(opts: {
  blur: number;
  opacity: number;
  borderOpacity: number;
  tintColor: string;
}): { css: string; background: string; border: string; backdropFilter: string } {
  const rgb = parseColorString(opts.tintColor);
  const bgAlpha = Math.max(0, Math.min(1, opts.opacity));
  const borderAlpha = Math.max(0, Math.min(1, opts.borderOpacity));
  const blurPx = Math.max(0, Math.min(48, Math.round(opts.blur)));
  const background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(bgAlpha.toFixed(2))})`;
  const border = `1px solid rgba(255, 255, 255, ${Number(borderAlpha.toFixed(2))})`;
  const backdropFilter = `blur(${blurPx}px)`;
  return {
    background,
    border,
    backdropFilter,
    css: [
      `background: ${background};`,
      `backdrop-filter: ${backdropFilter};`,
      `-webkit-backdrop-filter: ${backdropFilter};`,
      `border: ${border};`,
      `border-radius: 16px;`,
    ].join("\n"),
  };
}

export function buildNeumorphismCss(opts: {
  baseColor: string;
  distance: number;
  blur: number;
  intensity: number;
  concave?: boolean;
}): { css: string; boxShadow: string; background: string } {
  const rgb = parseColorString(opts.baseColor);
  const d = Math.max(2, Math.min(40, Math.round(opts.distance)));
  const blur = Math.max(4, Math.min(80, Math.round(opts.blur)));
  const factor = Math.max(0.05, Math.min(0.4, opts.intensity));
  const shift = (v: number, delta: number) => Math.max(0, Math.min(255, Math.round(v + delta)));
  const dark = `rgb(${shift(rgb.r, -255 * factor)}, ${shift(rgb.g, -255 * factor)}, ${shift(rgb.b, -255 * factor)})`;
  const light = `rgb(${shift(rgb.r, 255 * factor)}, ${shift(rgb.g, 255 * factor)}, ${shift(rgb.b, 255 * factor)})`;
  const insetPrefix = opts.concave ? "inset " : "";
  const boxShadow = `${insetPrefix}${d}px ${d}px ${blur}px ${dark}, ${insetPrefix}-${d}px -${d}px ${blur}px ${light}`;
  const background = rgb.hex;
  return {
    background,
    boxShadow,
    css: [`background: ${background};`, `border-radius: 20px;`, `box-shadow: ${boxShadow};`].join(
      "\n"
    ),
  };
}

export function buildNeoBrutalismCss(opts: {
  background: string;
  borderColor: string;
  borderWidth: number;
  offsetX: number;
  offsetY: number;
  radius: number;
}): { css: string; boxShadow: string; border: string } {
  const bw = Math.max(1, Math.round(opts.borderWidth));
  const ox = Math.round(opts.offsetX);
  const oy = Math.round(opts.offsetY);
  const r = Math.max(0, Math.round(opts.radius));
  const bg = parseColorString(opts.background).hex;
  const bc = parseColorString(opts.borderColor).hex;
  const border = `${bw}px solid ${bc}`;
  const boxShadow = `${ox}px ${oy}px 0px ${bc}`;
  return {
    border,
    boxShadow,
    css: [
      `background: ${bg};`,
      `border: ${border};`,
      `border-radius: ${r}px;`,
      `box-shadow: ${boxShadow};`,
    ].join("\n"),
  };
}

export function buildCssButtonStyles(opts: {
  label: string;
  bgColor: string;
  textColor: string;
  paddingY: number;
  paddingX: number;
  radius: number;
  fontSize: number;
}): { css: string; html: string } {
  const bg = parseColorString(opts.bgColor).hex;
  const fg = parseColorString(opts.textColor).hex;
  const py = Math.max(4, Math.round(opts.paddingY));
  const px = Math.max(8, Math.round(opts.paddingX));
  const radius = Math.max(0, Math.round(opts.radius));
  const fs = Math.max(11, Math.round(opts.fontSize));
  const safeLabel = opts.label.replace(/[<>]/g, "") || "Get started";
  const css = [
    `.btn {`,
    `  display: inline-flex;`,
    `  align-items: center;`,
    `  justify-content: center;`,
    `  background: ${bg};`,
    `  color: ${fg};`,
    `  padding: ${py}px ${px}px;`,
    `  border: none;`,
    `  border-radius: ${radius}px;`,
    `  font-size: ${fs}px;`,
    `  font-weight: 600;`,
    `  cursor: pointer;`,
    `  transition: transform 140ms ease, filter 140ms ease;`,
    `}`,
    `.btn:hover {`,
    `  filter: brightness(0.95);`,
    `  transform: translateY(-1px);`,
    `}`,
  ].join("\n");
  const html = `<button class="btn" type="button">${safeLabel}</button>`;
  return { css, html };
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateCssBlob(opts: {
  seed: number;
  points: number;
  variance: number;
  color: string;
  size?: number;
}): { borderRadiusCss: string; svgMarkup: string; pathData: string } {
  const rand = seededRandom(opts.seed);
  const size = Math.max(120, Math.min(600, opts.size ?? 260));
  const count = Math.max(5, Math.min(12, Math.round(opts.points)));
  const variance = Math.max(5, Math.min(45, opts.variance)) / 100;
  const cx = size / 2;
  const cy = size / 2;
  const baseRadius = size * 0.36;
  const color = parseColorString(opts.color).hex;

  const coords: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = baseRadius * (1 + (rand() * 2 - 1) * variance);
    coords.push([
      Number((cx + Math.cos(angle) * radius).toFixed(1)),
      Number((cy + Math.sin(angle) * radius).toFixed(1)),
    ]);
  }

  // Smooth closed quadratic curve using midpoints
  const mid = (a: [number, number], b: [number, number]): [number, number] => [
    Number(((a[0] + b[0]) / 2).toFixed(1)),
    Number(((a[1] + b[1]) / 2).toFixed(1)),
  ];
  const start = mid(coords[coords.length - 1], coords[0]);
  const cmds: string[] = [`M ${start[0]} ${start[1]}`];
  for (let i = 0; i < coords.length; i++) {
    const curr = coords[i];
    const next = coords[(i + 1) % coords.length];
    const m = mid(curr, next);
    cmds.push(`Q ${curr[0]} ${curr[1]} ${m[0]} ${m[1]}`);
  }
  cmds.push("Z");
  const pathData = cmds.join(" ");

  const p = (idx: number) => Math.round(32 + (idx + rand() * 0.6) * 14);
  const borderRadiusCss = `border-radius: ${p(1)}% ${p(2)}% ${p(1)}% ${p(2)}% / ${p(2)}% ${p(1)}% ${p(2)}% ${p(1)}%;`;

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">\n  <path d="${pathData}" fill="${color}" />\n</svg>`;
  return { borderRadiusCss, svgMarkup, pathData };
}

export function generateCssNoise(opts: {
  baseFrequency: number;
  octaves: number;
  opacity: number;
}): { svgMarkup: string; css: string } {
  const bf = Math.max(0.1, Math.min(2.5, Number(opts.baseFrequency.toFixed(2))));
  const oct = Math.max(1, Math.min(6, Math.round(opts.octaves)));
  const op = Math.max(0.02, Math.min(0.8, Number(opts.opacity.toFixed(2))));
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="${oct}" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="${op}"/></svg>`;
  const encoded = encodeURIComponent(svgMarkup);
  const css = [
    `.noise-overlay {`,
    `  background-image: url("data:image/svg+xml,${encoded}");`,
    `  background-repeat: repeat;`,
    `}`,
  ].join("\n");
  return { svgMarkup, css };
}

export function calculateTypeScale(opts: {
  basePx: number;
  ratio: number;
  stepsUp?: number;
  stepsDown?: number;
}): Array<{ token: string; px: number; rem: number; sample: string }> {
  const base = Math.max(10, Math.min(32, opts.basePx));
  const ratio = Math.max(1.05, Math.min(2, opts.ratio));
  const up = opts.stepsUp ?? 5;
  const down = opts.stepsDown ?? 2;
  const rows: Array<{ token: string; px: number; rem: number; sample: string }> = [];
  for (let i = up; i >= -down; i--) {
    const px = Number((base * Math.pow(ratio, i)).toFixed(2));
    const rem = Number((px / 16).toFixed(3));
    const token =
      i === 0 ? "text-base" : i > 0 ? `text-h${up - i + 1}` : i === -1 ? "text-sm" : "text-xs";
    rows.push({
      token,
      px,
      rem,
      sample: i > 2 ? "Calm local tools" : "Everything works on your computer.",
    });
  }
  return rows;
}

export function calculateSpacingScale(
  basePx: number,
  multipliers: number[] = [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16]
): Array<{ token: string; px: number; rem: number }> {
  const safeBase = Math.max(2, Math.min(32, basePx));
  return multipliers.map((mult, idx) => {
    const px = Number((safeBase * mult).toFixed(1));
    return {
      token: `space-${idx + 1}`,
      px,
      rem: Number((px / 16).toFixed(3)),
    };
  });
}

export function calculateResponsiveFontClamp(opts: {
  minFontPx: number;
  maxFontPx: number;
  minViewportPx: number;
  maxViewportPx: number;
  rootFontPx?: number;
}): { css: string; clampValue: string; slopeVw: number; interceptRem: number } {
  const root = opts.rootFontPx && opts.rootFontPx > 0 ? opts.rootFontPx : 16;
  const minVw = Math.max(200, opts.minViewportPx);
  const maxVw = Math.max(minVw + 10, opts.maxViewportPx);
  const minFont = Math.max(8, opts.minFontPx);
  const maxFont = Math.max(minFont, opts.maxFontPx);

  const minRem = minFont / root;
  const maxRem = maxFont / root;
  const slope = (maxFont - minFont) / (maxVw - minVw);
  const slopeVw = Number((slope * 100).toFixed(4));
  const yAxisPx = -minVw * slope + minFont;
  const interceptRem = Number((yAxisPx / root).toFixed(4));
  const sign = interceptRem >= 0 ? "+" : "-";
  const clampValue = `clamp(${Number(minRem.toFixed(4))}rem, ${interceptRem === 0 ? "" : `${interceptRem >= 0 ? "" : "-"}${Math.abs(interceptRem)}rem ${sign} `}${slopeVw}vw, ${Number(maxRem.toFixed(4))}rem)`;
  return {
    clampValue,
    slopeVw,
    interceptRem,
    css: `font-size: clamp(${Number(minRem.toFixed(4))}rem, ${interceptRem}rem + ${slopeVw}vw, ${Number(maxRem.toFixed(4))}rem);`,
  };
}

export function calculateDisplayDpi(opts: {
  widthPx: number;
  heightPx: number;
  diagonalIn: number;
  printDpi?: number;
}): {
  ppi: number;
  megapixels: number;
  aspectRatio: string;
  physicalWidthIn: number;
  physicalHeightIn: number;
  printWidthIn: number;
  printHeightIn: number;
  printWidthCm: number;
  printHeightCm: number;
} {
  if (opts.widthPx <= 0 || opts.heightPx <= 0 || opts.diagonalIn <= 0) {
    throw new Error("Width, height, and screen diagonal must be positive numbers.");
  }
  const diagPx = Math.hypot(opts.widthPx, opts.heightPx);
  const ppi = Number((diagPx / opts.diagonalIn).toFixed(2));
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(Math.round(opts.widthPx), Math.round(opts.heightPx)) || 1;
  const dpi = opts.printDpi && opts.printDpi > 0 ? opts.printDpi : 300;
  const printWidthIn = Number((opts.widthPx / dpi).toFixed(2));
  const printHeightIn = Number((opts.heightPx / dpi).toFixed(2));
  return {
    ppi,
    megapixels: Number(((opts.widthPx * opts.heightPx) / 1_000_000).toFixed(2)),
    aspectRatio: `${Math.round(opts.widthPx / g)}:${Math.round(opts.heightPx / g)}`,
    physicalWidthIn: Number((opts.widthPx / ppi).toFixed(2)),
    physicalHeightIn: Number((opts.heightPx / ppi).toFixed(2)),
    printWidthIn,
    printHeightIn,
    printWidthCm: Number((printWidthIn * 2.54).toFixed(2)),
    printHeightCm: Number((printHeightIn * 2.54).toFixed(2)),
  };
}

export interface FontPairingOption {
  id: string;
  name: string;
  vibe: string;
  headingFont: string;
  bodyFont: string;
  headingWeight: number;
  sampleTitle: string;
  sampleBody: string;
}

export const CURATED_FONT_PAIRINGS: FontPairingOption[] = [
  {
    id: "editorial-calm",
    name: "Inter + Georgia",
    vibe: "Clean modern UI paired with warm editorial reading copy",
    headingFont: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    bodyFont: "Georgia, Cambria, 'Times New Roman', serif",
    headingWeight: 700,
    sampleTitle: "Design with calm proportions",
    sampleBody:
      "Every headline and paragraph stays legible without loading a single remote stylesheet.",
  },
  {
    id: "classic-print",
    name: "Baskerville + Inter",
    vibe: "Classic serif authority balanced by crisp neutral body text",
    headingFont: "Baskerville, Georgia, 'Times New Roman', serif",
    bodyFont: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    headingWeight: 700,
    sampleTitle: "Quarterly Field Notes",
    sampleBody: "Crisp sans-serif body text keeps tables, forms, and helper notes easy to scan.",
  },
  {
    id: "product-docs",
    name: "Avenir Next + SF Mono",
    vibe: "Friendly technical documentation with clear code accents",
    headingFont: "'Avenir Next', Inter, -apple-system, sans-serif",
    bodyFont: "ui-monospace, 'SF Mono', Menlo, Monaco, monospace",
    headingWeight: 600,
    sampleTitle: "Local API Reference",
    sampleBody: "sha256(bytes) runs offline and finishes in milliseconds on your machine.",
  },
  {
    id: "minimal-studio",
    name: "Helvetica Neue + Palatino",
    vibe: "Studio clarity with humanist book warmth",
    headingFont: "'Helvetica Neue', Arial, sans-serif",
    bodyFont: "Palatino, 'Palatino Linotype', Georgia, serif",
    headingWeight: 600,
    sampleTitle: "Studio Archive Volume IV",
    sampleBody: "Pair clean geometric titles with generous line spacing for long-form essays.",
  },
];

export interface FontInspectionResult {
  format: "TTF" | "OTF" | "WOFF" | "WOFF2";
  familyName: string;
  subfamily: string;
  fullName: string;
  version: string;
  designer: string;
  license: string;
  tables: string[];
  numGlyphs: number | null;
  unitsPerEm: number | null;
  weightClass: number | null;
  byteSize: number;
}

function readU16BE(bytes: Uint8Array, offset: number): number {
  if (offset + 2 > bytes.byteLength) return 0;
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function readU32BE(bytes: Uint8Array, offset: number): number {
  if (offset + 4 > bytes.byteLength) return 0;
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  let out = "";
  for (let i = 0; i < len && offset + i < bytes.byteLength; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

function decodeUtf16Be(bytes: Uint8Array, start: number, len: number): string {
  let out = "";
  for (let i = 0; i + 1 < len && start + i + 1 < bytes.byteLength; i += 2) {
    const code = (bytes[start + i] << 8) | bytes[start + i + 1];
    if (code >= 0x20 || code === 0x0a) {
      out += String.fromCharCode(code);
    }
  }
  return out.trim();
}

export function inspectFontBytes(bytes: Uint8Array): FontInspectionResult {
  if (bytes.byteLength < 12) {
    throw new Error("That file is too small to be a valid font.");
  }

  const sig = readAscii(bytes, 0, 4);
  const sig32 = readU32BE(bytes, 0);

  if (sig === "wOF2") {
    const numTables = readU16BE(bytes, 12);
    return {
      format: "WOFF2",
      familyName: "WOFF2 compressed font",
      subfamily: "Compressed sfnt container",
      fullName: "WOFF2 webfont",
      version: `WOFF2 (${readU16BE(bytes, 16)}.${readU16BE(bytes, 18)})`,
      designer: "",
      license: "",
      tables: [],
      numGlyphs: null,
      unitsPerEm: null,
      weightClass: null,
      byteSize: bytes.byteLength + (numTables ? 0 : 0),
    };
  }

  if (sig === "wOFF") {
    const numTables = readU16BE(bytes, 12);
    const tables: string[] = [];
    for (let i = 0; i < numTables && 44 + i * 20 + 4 <= bytes.byteLength; i++) {
      tables.push(readAscii(bytes, 44 + i * 20, 4));
    }
    return {
      format: "WOFF",
      familyName: "WOFF font container",
      subfamily: "Web Open Font Format",
      fullName: "WOFF font",
      version: `${readU16BE(bytes, 24)}.${readU16BE(bytes, 26)}`,
      designer: "",
      license: "",
      tables,
      numGlyphs: null,
      unitsPerEm: null,
      weightClass: null,
      byteSize: bytes.byteLength,
    };
  }

  const isTtf = sig32 === 0x00010000 || sig === "true";
  const isOtf = sig === "OTTO";
  if (!isTtf && !isOtf) {
    throw new Error("That file does not look like a TTF, OTF, WOFF, or WOFF2 font.");
  }

  const format = isOtf ? "OTF" : "TTF";
  const numTables = readU16BE(bytes, 4);
  const tableOffsets = new Map<string, { offset: number; length: number }>();
  const tables: string[] = [];

  for (let i = 0; i < numTables; i++) {
    const recOffset = 12 + i * 16;
    if (recOffset + 16 > bytes.byteLength) break;
    const tag = readAscii(bytes, recOffset, 4);
    const offset = readU32BE(bytes, recOffset + 8);
    const length = readU32BE(bytes, recOffset + 12);
    tables.push(tag);
    tableOffsets.set(tag, { offset, length });
  }

  let unitsPerEm: number | null = null;
  const head = tableOffsets.get("head");
  if (head && head.offset + 20 <= bytes.byteLength) {
    unitsPerEm = readU16BE(bytes, head.offset + 18);
  }

  let numGlyphs: number | null = null;
  const maxp = tableOffsets.get("maxp");
  if (maxp && maxp.offset + 6 <= bytes.byteLength) {
    numGlyphs = readU16BE(bytes, maxp.offset + 4);
  }

  let weightClass: number | null = null;
  const os2 = tableOffsets.get("OS/2");
  if (os2 && os2.offset + 6 <= bytes.byteLength) {
    weightClass = readU16BE(bytes, os2.offset + 4);
  }

  const names = new Map<number, string>();
  const nameTable = tableOffsets.get("name");
  if (nameTable && nameTable.offset + 6 <= bytes.byteLength) {
    const count = readU16BE(bytes, nameTable.offset + 2);
    const stringOffset = readU16BE(bytes, nameTable.offset + 4);
    const storageStart = nameTable.offset + stringOffset;
    for (let i = 0; i < count; i++) {
      const rec = nameTable.offset + 6 + i * 12;
      if (rec + 12 > bytes.byteLength) break;
      const platformId = readU16BE(bytes, rec);
      const nameId = readU16BE(bytes, rec + 6);
      const len = readU16BE(bytes, rec + 8);
      const strRelOffset = readU16BE(bytes, rec + 10);
      const absStart = storageStart + strRelOffset;
      if (absStart + len > bytes.byteLength) continue;
      let decoded = "";
      if (platformId === 3 || platformId === 0) {
        decoded = decodeUtf16Be(bytes, absStart, len);
      } else {
        decoded = readAscii(bytes, absStart, len)
          .replace(/[^\x20-\x7e]/g, "")
          .trim();
      }
      if (decoded && (!names.has(nameId) || platformId === 3)) {
        names.set(nameId, decoded);
      }
    }
  }

  return {
    format,
    familyName: names.get(1) ?? "Unknown font family",
    subfamily: names.get(2) ?? "Regular",
    fullName: names.get(4) ?? names.get(1) ?? "Font",
    version: names.get(5) ?? "1.0",
    designer: names.get(9) ?? "",
    license: names.get(13) ?? "",
    tables,
    numGlyphs,
    unitsPerEm,
    weightClass,
    byteSize: bytes.byteLength,
  };
}

export interface SvgInspectionSummary {
  viewBox: string | null;
  width: string | null;
  height: string | null;
  elementCounts: Record<string, number>;
  colors: string[];
  safetyIssues: SvgSafetyIssue[];
  byteSize: number;
}

export function inspectSvgMarkup(svgText: string): SvgInspectionSummary {
  const trimmed = svgText.trim();
  if (!trimmed || !/<svg[\s>]/i.test(trimmed)) {
    throw new Error("That does not look like an SVG file.");
  }

  const rootMatch = trimmed.match(/<svg([^>]*)>/i);
  const attrs = rootMatch?.[1] ?? "";
  const attr = (name: string) => {
    const m = attrs.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"));
    return m ? m[1] : null;
  };

  const tags = ["path", "circle", "rect", "ellipse", "line", "polygon", "polyline", "g", "text"];
  const elementCounts: Record<string, number> = {};
  for (const tag of tags) {
    const matches = trimmed.match(new RegExp(`<${tag}(?:\\s|>|\\/)`, "gi"));
    if (matches && matches.length > 0) {
      elementCounts[tag] = matches.length;
    }
  }

  const colors = Array.from(
    new Set((trimmed.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).map((hex) => hex.toUpperCase()))
  ).slice(0, 16);

  const safetyIssues: SvgSafetyIssue[] = [];
  if (/<script\b/i.test(trimmed)) {
    safetyIssues.push({ reason: "Contains <script> tags" });
  }
  if (/\son[a-z]+\s*=/i.test(trimmed)) {
    safetyIssues.push({ reason: "Contains inline event handlers (on*)" });
  }

  return {
    viewBox: attr("viewBox"),
    width: attr("width"),
    height: attr("height"),
    elementCounts,
    colors,
    safetyIssues,
    byteSize: new TextEncoder().encode(trimmed).byteLength,
  };
}

export function optimizeSvgMarkup(
  svgText: string,
  options: { removeMetadata?: boolean; stripScripts?: boolean } = {}
): { optimized: string; beforeBytes: number; afterBytes: number; savedPercent: number } {
  const trimmed = svgText.trim();
  if (!trimmed || !/<svg[\s>]/i.test(trimmed)) {
    throw new Error("That does not look like an SVG file.");
  }
  const beforeBytes = new TextEncoder().encode(svgText).byteLength;
  let out = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  if (options.removeMetadata !== false) {
    out = out
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
      .replace(/<(?:sodipodi|inkscape):[^>]*\/>/gi, "")
      .replace(/<(?:sodipodi|inkscape):[\s\S]*?<\/(?:sodipodi|inkscape):[^>]*>/gi, "")
      .replace(/\s(?:inkscape|sodipodi):[a-zA-Z0-9_-]+="[^"]*"/gi, "");
  }

  if (options.stripScripts !== false) {
    out = out
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
      .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "");
  }

  out = out
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .replace(/<g>\s*<\/g>/gi, "")
    .trim();

  const afterBytes = new TextEncoder().encode(out).byteLength;
  const savedPercent =
    beforeBytes > 0 ? Math.max(0, Math.round(((beforeBytes - afterBytes) / beforeBytes) * 100)) : 0;
  return {
    optimized: out,
    beforeBytes,
    afterBytes,
    savedPercent,
  };
}
