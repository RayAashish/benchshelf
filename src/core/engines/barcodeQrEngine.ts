import { unzlibSync } from "fflate";
import jsQR from "jsqr";
import QRCode from "qrcode";

// ---------- EAN-13 & UPC-A Encoding ----------
const EAN_A = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const EAN_B = [
  "0100111",
  "0110011",
  "0011011",
  "0100001",
  "0011101",
  "0111001",
  "0000101",
  "0010001",
  "0001001",
  "0010111",
];
const EAN_C = [
  "1110010",
  "1100110",
  "1101100",
  "1000010",
  "1011100",
  "1001110",
  "1010000",
  "1000100",
  "1001000",
  "1110100",
];
const EAN_PARITY = [
  "AAAAAA",
  "AABABB",
  "AABBAB",
  "AABBBA",
  "ABAABB",
  "ABBAAB",
  "ABBBAA",
  "ABABAB",
  "ABABBA",
  "ABBABA",
];

export function computeEanUpcCheckDigit(digitsWithoutCheck: string): number {
  let sum = 0;
  const rev = digitsWithoutCheck.split("").reverse();
  for (let i = 0; i < rev.length; i++) {
    sum += Number(rev[i]) * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeEan13Svg(rawDigits: string): { code: string; svg: string } {
  const clean = rawDigits.replace(/\D/g, "");
  if (clean.length !== 12 && clean.length !== 13) {
    throw new Error("EAN-13 requires 12 digits (check digit added) or 13 digits.");
  }
  const check = computeEanUpcCheckDigit(clean.slice(0, 12));
  if (clean.length === 13 && Number(clean[12]) !== check) {
    throw new Error(`Invalid EAN-13 check digit (expected ${check}).`);
  }
  const full = clean.slice(0, 12) + String(check);
  const first = Number(full[0]);
  const pattern = EAN_PARITY[first];
  let bits = "101";
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i]);
    bits += pattern[i - 1] === "A" ? EAN_A[d] : EAN_B[d];
  }
  bits += "01010";
  for (let i = 7; i <= 12; i++) {
    bits += EAN_C[Number(full[i])];
  }
  bits += "101";

  return {
    code: full,
    svg: renderBarcodeBitsSvg(bits, full),
  };
}

export function encodeUpcASvg(rawDigits: string): { code: string; svg: string } {
  const clean = rawDigits.replace(/\D/g, "");
  if (clean.length !== 11 && clean.length !== 12) {
    throw new Error("UPC-A requires 11 digits (check digit added) or 12 digits.");
  }
  const check = computeEanUpcCheckDigit(clean.slice(0, 11));
  if (clean.length === 12 && Number(clean[11]) !== check) {
    throw new Error(`Invalid UPC-A check digit (expected ${check}).`);
  }
  const full = clean.slice(0, 11) + String(check);
  const ean = encodeEan13Svg("0" + full);
  return { code: full, svg: renderBarcodeBitsSvg(extractBitsPlaceholder(ean.svg), full) };
}

function extractBitsPlaceholder(svg: string): string {
  const m = svg.match(/data-bits="([01]+)"/);
  return m?.[1] ?? "101";
}

// Code 39 clean general ASCII barcode (supports 0-9, A-Z, space, - . $ / + %)
const CODE39_MAP: Record<string, string> = {
  "0": "101001101101",
  "1": "110100101011",
  "2": "101100101011",
  "3": "110110010101",
  "4": "101001101011",
  "5": "110100110101",
  "6": "101100110101",
  "7": "101001011011",
  "8": "110100101101",
  "9": "101100101101",
  A: "110101001011",
  B: "101101001011",
  C: "110110100101",
  D: "101011001011",
  E: "110101100101",
  F: "101101100101",
  G: "101010011011",
  H: "110101001101",
  I: "101101001101",
  J: "101011001101",
  K: "110101010011",
  L: "101101010011",
  M: "110110101001",
  N: "101011010011",
  O: "110101101001",
  P: "101101101001",
  Q: "101010110011",
  R: "110101011001",
  S: "101101011001",
  T: "101011011001",
  U: "110010101011",
  V: "100110101011",
  W: "110011010101",
  X: "100101101011",
  Y: "110010110101",
  Z: "100110110101",
  "-": "100101011011",
  ".": "110010101101",
  " ": "100110101101",
  $: "100100100101",
  "/": "100100101001",
  "+": "100101001001",
  "%": "101001001001",
  "*": "100101101101",
};

export function encodeCode39Svg(text: string): { code: string; svg: string } {
  const upper = text.trim().toUpperCase();
  if (!upper) throw new Error("Enter text or numbers to encode as a barcode.");
  for (const ch of upper) {
    if (!CODE39_MAP[ch]) {
      throw new Error(
        `Code 39 supports A–Z, 0–9, space, and - . $ / + % ("${ch}" is unsupported).`
      );
    }
  }
  const wrapped = `*${upper}*`;
  const bits = wrapped
    .split("")
    .map((ch) => CODE39_MAP[ch])
    .join("0");
  return { code: upper, svg: renderBarcodeBitsSvg(bits, upper) };
}

function renderBarcodeBitsSvg(bits: string, label: string): string {
  const barWidth = 2;
  const padX = 16;
  const width = bits.length * barWidth + padX * 2;
  const height = 100;
  const bars: string[] = [];
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === "1") {
      bars.push(
        `<rect x="${padX + i * barWidth}" y="12" width="${barWidth}" height="64" fill="#111111" />`
      );
    }
  }
  const safeLabel = label.replace(/[<>&"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" data-bits="${bits}"><rect width="100%" height="100%" fill="#FFFFFF" />${bars.join("")}<text x="${width / 2}" y="91" text-anchor="middle" font-family="monospace" font-size="13" fill="#111111">${safeLabel}</text></svg>`;
}

// ---------- Wi-Fi & vCard QR Code Generators ----------

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, "\\$1");
}

export async function generateWifiQrSvg(opts: {
  ssid: string;
  password: string;
  security: "WPA" | "WEP" | "nopass";
  hidden?: boolean;
}): Promise<{ payload: string; svg: string; pngBytes: Uint8Array }> {
  if (!opts.ssid.trim()) throw new Error("Enter the Wi-Fi network name (SSID).");
  const payload = `WIFI:T:${opts.security};S:${escapeWifiField(opts.ssid.trim())};P:${escapeWifiField(opts.password)};H:${opts.hidden ? "true" : "false"};;`;
  const svg = await QRCode.toString(payload, { type: "svg", margin: 2, width: 280 });
  const dataUrl = await QRCode.toDataURL(payload, { margin: 2, width: 512 });
  const pngBytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
  return { payload, svg, pngBytes };
}

export async function generateVcardQrSvg(opts: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  org?: string;
  website?: string;
}): Promise<{ payload: string; svg: string; pngBytes: Uint8Array }> {
  if (!opts.firstName.trim() && !opts.lastName.trim() && !opts.org?.trim()) {
    throw new Error("Enter at least a name or organization for the contact card.");
  }
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${opts.lastName.trim()};${opts.firstName.trim()};;;`,
    `FN:${[opts.firstName.trim(), opts.lastName.trim()].filter(Boolean).join(" ") || opts.org?.trim()}`,
    ...(opts.org?.trim() ? [`ORG:${opts.org.trim()}`] : []),
    ...(opts.phone.trim() ? [`TEL:${opts.phone.trim()}`] : []),
    ...(opts.email.trim() ? [`EMAIL:${opts.email.trim()}`] : []),
    ...(opts.website?.trim() ? [`URL:${opts.website.trim()}`] : []),
    "END:VCARD",
  ];
  const payload = lines.join("\n");
  const svg = await QRCode.toString(payload, { type: "svg", margin: 2, width: 280 });
  const dataUrl = await QRCode.toDataURL(payload, { margin: 2, width: 512 });
  const pngBytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
  return { payload, svg, pngBytes };
}

// ---------- Offline QR Scanner (PNG pure-TS decoder + Browser Canvas fallback) ----------

function decodePngToRgbaPureTs(
  bytes: Uint8Array
): { data: Uint8ClampedArray; width: number; height: number } | null {
  if (
    bytes.byteLength < 33 ||
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  let plte: Uint8Array | null = null;
  const idatChunks: Uint8Array[] = [];
  let offset = 8;

  while (offset + 12 <= bytes.byteLength) {
    const len = view.getUint32(offset, false);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    const dataStart = offset + 8;
    if (dataStart + len > bytes.byteLength) break;
    if (type === "IHDR" && len >= 13) {
      width = view.getUint32(dataStart, false);
      height = view.getUint32(dataStart + 4, false);
      bitDepth = bytes[dataStart + 8];
      colorType = bytes[dataStart + 9];
    } else if (type === "PLTE") {
      plte = bytes.subarray(dataStart, dataStart + len);
    } else if (type === "IDAT") {
      idatChunks.push(bytes.subarray(dataStart, dataStart + len));
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }

  if (!width || !height || ![1, 2, 4, 8].includes(bitDepth) || idatChunks.length === 0) {
    return null;
  }
  const channels =
    colorType === 6
      ? 4
      : colorType === 2
        ? 3
        : colorType === 4
          ? 2
          : colorType === 0 || colorType === 3
            ? 1
            : 0;
  if (!channels) return null;

  const totalLen = idatChunks.reduce((a, b) => a + b.byteLength, 0);
  const compressed = new Uint8Array(totalLen);
  let ptr = 0;
  for (const ch of idatChunks) {
    compressed.set(ch, ptr);
    ptr += ch.byteLength;
  }
  let raw: Uint8Array;
  try {
    raw = unzlibSync(compressed);
  } catch {
    return null;
  }
  const bpp = Math.max(1, Math.ceil((bitDepth * channels) / 8));
  const stride = Math.ceil((width * bitDepth * channels) / 8);
  const rgba = new Uint8ClampedArray(width * height * 4);
  const prevRow = new Uint8Array(stride);
  const currRow = new Uint8Array(stride);

  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    if (rowStart >= raw.length) break;
    const filter = raw[rowStart];
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + 1 + x] ?? 0;
      const left = x >= bpp ? currRow[x - bpp] : 0;
      const up = prevRow[x];
      const upLeft = x >= bpp ? prevRow[x - bpp] : 0;
      let decoded = val;
      if (filter === 1) decoded = (val + left) & 0xff;
      else if (filter === 2) decoded = (val + up) & 0xff;
      else if (filter === 3) decoded = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) decoded = (val + paeth(left, up, upLeft)) & 0xff;
      currRow[x] = decoded;
    }
    for (let px = 0; px < width; px++) {
      const dst = (y * width + px) * 4;
      if (bitDepth < 8) {
        const bitPos = px * bitDepth;
        const byteIdx = Math.floor(bitPos / 8);
        const shift = 8 - bitDepth - (bitPos % 8);
        const mask = (1 << bitDepth) - 1;
        const sample = (currRow[byteIdx] >> shift) & mask;
        if (colorType === 3 && plte && sample * 3 + 2 < plte.length) {
          rgba[dst] = plte[sample * 3];
          rgba[dst + 1] = plte[sample * 3 + 1];
          rgba[dst + 2] = plte[sample * 3 + 2];
        } else {
          const gray = Math.round((sample / mask) * 255);
          rgba[dst] = rgba[dst + 1] = rgba[dst + 2] = gray;
        }
        rgba[dst + 3] = 255;
      } else {
        const src = px * channels;
        if (colorType === 3 && plte && currRow[src] * 3 + 2 < plte.length) {
          const idx = currRow[src] * 3;
          rgba[dst] = plte[idx];
          rgba[dst + 1] = plte[idx + 1];
          rgba[dst + 2] = plte[idx + 2];
          rgba[dst + 3] = 255;
        } else if (channels === 4) {
          rgba[dst] = currRow[src];
          rgba[dst + 1] = currRow[src + 1];
          rgba[dst + 2] = currRow[src + 2];
          rgba[dst + 3] = currRow[src + 3];
        } else if (channels === 3) {
          rgba[dst] = currRow[src];
          rgba[dst + 1] = currRow[src + 1];
          rgba[dst + 2] = currRow[src + 2];
          rgba[dst + 3] = 255;
        } else if (channels === 2) {
          rgba[dst] = rgba[dst + 1] = rgba[dst + 2] = currRow[src];
          rgba[dst + 3] = currRow[src + 1];
        } else {
          rgba[dst] = rgba[dst + 1] = rgba[dst + 2] = currRow[src];
          rgba[dst + 3] = 255;
        }
      }
    }
    prevRow.set(currRow);
  }
  return { data: rgba, width, height };
}

export async function decodeQrFromImageBytes(
  bytes: Uint8Array,
  mime = "image/png"
): Promise<string> {
  if (bytes.byteLength === 0) throw new Error("That file is empty.");
  const pngPixels = decodePngToRgbaPureTs(bytes);
  if (pngPixels) {
    const code = jsQR(pngPixels.data, pngPixels.width, pngPixels.height);
    if (code?.data) return code.data;
  }

  if (typeof document !== "undefined" && typeof createImageBitmap === "function") {
    const blob = new Blob([Uint8Array.from(bytes)], { type: mime });
    const bmp = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(bmp, 0, 0);
      const img = ctx.getImageData(0, 0, bmp.width, bmp.height);
      bmp.close?.();
      const found = jsQR(img.data, img.width, img.height);
      if (found?.data) return found.data;
    }
  }

  throw new Error("Could not find a readable QR code in that image.");
}
