import { encodeWavPcm16 } from "./audioSynthEngine";
import { parseColorString } from "./colorEngine";

function csprngInt(maxExclusive: number): number {
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % maxExclusive;
}

export function rollDice(
  sides: number,
  count: number
): { rolls: number[]; total: number; isCoinFlip: boolean } {
  const safeSides = Math.max(2, Math.min(1000, Math.round(sides)));
  const safeCount = Math.max(1, Math.min(50, Math.round(count)));
  const rolls: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    rolls.push(csprngInt(safeSides) + 1);
  }
  return {
    rolls,
    total: rolls.reduce((a, b) => a + b, 0),
    isCoinFlip: safeSides === 2,
  };
}

export function generateRandomNumbers(
  min: number,
  max: number,
  count: number,
  uniqueOnly = false
): number[] {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  const span = hi - lo + 1;
  const safeCount = Math.max(1, Math.min(100, Math.round(count)));
  if (uniqueOnly && safeCount > span) {
    throw new Error(`Cannot pick ${safeCount} unique integers between ${lo} and ${hi}.`);
  }
  if (!uniqueOnly) {
    return Array.from({ length: safeCount }, () => lo + csprngInt(span));
  }
  const picked = new Set<number>();
  while (picked.size < safeCount) {
    picked.add(lo + csprngInt(span));
  }
  return Array.from(picked);
}

const FIRST_NAMES = [
  "Aria",
  "Ben",
  "Clara",
  "Devon",
  "Elena",
  "Felix",
  "Grace",
  "Hugo",
  "Iris",
  "Jonah",
  "Kira",
  "Leo",
  "Maya",
  "Noah",
  "Olive",
  "Priya",
  "Quinn",
  "Rohan",
  "Sana",
  "Toby",
  "Uma",
  "Victor",
  "Wren",
  "Xavier",
  "Yara",
  "Zane",
  "Nora",
  "Samir",
  "Tessa",
  "Milo",
];

const LAST_NAMES = [
  "Alvarez",
  "Bennett",
  "Chen",
  "Das",
  "Ellis",
  "Foster",
  "Garcia",
  "Hayes",
  "Ibrahim",
  "Jensen",
  "Kapoor",
  "Lin",
  "Mitchell",
  "Nakamura",
  "Okafor",
  "Patel",
  "Reed",
  "Silva",
  "Tanaka",
  "Vance",
  "Walker",
  "Young",
  "Zhang",
  "Brooks",
  "Diaz",
  "kim",
  "Morgan",
  "Nguyen",
  "Park",
  "Ross",
];

export function generateRandomNames(count = 5): string[] {
  const n = Math.max(1, Math.min(50, Math.round(count)));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const first = FIRST_NAMES[csprngInt(FIRST_NAMES.length)];
    const last = LAST_NAMES[csprngInt(LAST_NAMES.length)];
    const capLast = last.charAt(0).toUpperCase() + last.slice(1);
    out.push(`${first} ${capLast}`);
  }
  return out;
}

export function generateRandomColors(count = 5) {
  const n = Math.max(1, Math.min(12, Math.round(count)));
  return Array.from({ length: n }, () => {
    const r = csprngInt(256);
    const g = csprngInt(256);
    const b = csprngInt(256);
    const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0").toUpperCase()).join("")}`;
    return parseColorString(hex);
  });
}

export function pickRandomItems(listText: string, count = 1): string[] {
  const items = listText
    .split(/[\r\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0)
    throw new Error("Enter at least one choice separated by lines or commas.");
  const pickCount = Math.max(1, Math.min(items.length, Math.round(count)));
  const pool = [...items];
  const chosen: string[] = [];
  for (let i = 0; i < pickCount; i++) {
    const idx = csprngInt(pool.length);
    chosen.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return chosen;
}

export type NoiseColor = "white" | "pink" | "brown";

export function generateNoiseWav(
  color: NoiseColor,
  durationSec = 5,
  sampleRate = 22050
): {
  wavBytes: Uint8Array;
  sampleCount: number;
} {
  const dur = Math.max(1, Math.min(30, durationSec));
  const len = Math.floor(dur * sampleRate);
  const samples = new Float32Array(len);
  const randBuf = new Uint32Array(1);
  const nextRand = () => {
    crypto.getRandomValues(randBuf);
    return (randBuf[0] / 4294967296) * 2 - 1;
  };

  let b0 = 0,
    b1 = 0,
    b2 = 0,
    brown = 0;
  for (let i = 0; i < len; i++) {
    const white = nextRand();
    if (color === "white") {
      samples[i] = white * 0.25;
    } else if (color === "pink") {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      samples[i] = Math.max(-0.9, Math.min(0.9, (b0 + b1 + b2 + white * 0.1848) * 0.12));
    } else {
      brown = (brown + 0.02 * white) / 1.02;
      samples[i] = Math.max(-0.9, Math.min(0.9, brown * 1.4));
    }
  }
  return {
    wavBytes: encodeWavPcm16(samples, null, sampleRate),
    sampleCount: len,
  };
}

export type ToneWave = "sine" | "square" | "triangle" | "sawtooth";

export function generateToneWav(
  freqHz: number,
  wave: ToneWave = "sine",
  durationSec = 3,
  sampleRate = 44100
): { wavBytes: Uint8Array; sampleCount: number } {
  const hz = Math.max(20, Math.min(8000, freqHz));
  const dur = Math.max(0.5, Math.min(20, durationSec));
  const len = Math.floor(dur * sampleRate);
  const samples = new Float32Array(len);
  const fade = Math.min(Math.floor(sampleRate * 0.02), Math.floor(len / 6));

  for (let i = 0; i < len; i++) {
    const phase = (i * hz) / sampleRate;
    const frac = phase - Math.floor(phase);
    let amp = 0;
    if (wave === "sine") amp = Math.sin(2 * Math.PI * phase);
    else if (wave === "square") amp = frac < 0.5 ? 1 : -1;
    else if (wave === "sawtooth") amp = 2 * frac - 1;
    else amp = 1 - 4 * Math.abs(Math.round(frac - 0.25) - (frac - 0.25));
    const env = i < fade ? i / fade : i > len - fade ? (len - i) / fade : 1;
    samples[i] = amp * env * 0.35;
  }
  return {
    wavBytes: encodeWavPcm16(samples, null, sampleRate),
    sampleCount: len,
  };
}
