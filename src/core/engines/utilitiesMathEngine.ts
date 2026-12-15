import {
  calculatePercentage,
  convertUnitValue,
  TEMPERATURE_UNITS,
  UNIT_DEFINITIONS,
  type UnitCategory,
} from "./calculatorEngine";

export { convertUnitValue, TEMPERATURE_UNITS, UNIT_DEFINITIONS, type UnitCategory };

export function parseNumberList(input: string): number[] {
  const tokens = input
    .split(/[\s,;|\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) throw new Error("Enter at least one number.");
  const nums = tokens.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) {
    throw new Error("All entries must be valid numbers.");
  }
  return nums;
}

export function calculateAverageStats(input: string) {
  const nums = parseNumberList(input);
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const counts = new Map<number, number>();
  let bestFreq = 0;
  for (const n of nums) {
    const c = (counts.get(n) ?? 0) + 1;
    counts.set(n, c);
    if (c > bestFreq) bestFreq = c;
  }
  const modes =
    bestFreq > 1
      ? Array.from(counts.entries())
          .filter(([, c]) => c === bestFreq)
          .map(([v]) => v)
      : [];
  return {
    count: nums.length,
    sum: Number(sum.toFixed(6)),
    mean: Number(mean.toFixed(6)),
    median: Number(median.toFixed(6)),
    modes,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    range: Number((sorted[sorted.length - 1] - sorted[0]).toFixed(6)),
  };
}

export function calculateWeightedAverage(pairsInput: string): {
  weightedAverage: number;
  totalWeight: number;
} {
  const lines = pairsInput
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new Error("Enter rows formatted as 'value, weight'.");
  let weightedSum = 0;
  let totalWeight = 0;
  for (const line of lines) {
    const parts = line
      .split(/[,:\s]+/)
      .filter(Boolean)
      .map(Number);
    if (
      parts.length < 2 ||
      !Number.isFinite(parts[0]) ||
      !Number.isFinite(parts[1]) ||
      parts[1] < 0
    ) {
      throw new Error(`Invalid row "${line}". Expected "value, weight".`);
    }
    weightedSum += parts[0] * parts[1];
    totalWeight += parts[1];
  }
  if (totalWeight <= 0) throw new Error("Total weight must be greater than zero.");
  return {
    weightedAverage: Number((weightedSum / totalWeight).toFixed(4)),
    totalWeight: Number(totalWeight.toFixed(4)),
  };
}

export function calculatePercentageChangeValue(fromVal: number, toVal: number) {
  return calculatePercentage("percent-change", fromVal, toVal);
}

export function solveProportionValue(a: number, b: number, c: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) {
    throw new Error("Value A must be a non-zero number (A / B = C / D).");
  }
  return Number(((b * c) / a).toFixed(4));
}

export function gcdTwo(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyRatio(a: number, b: number, scaleWidthTo?: number) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
    throw new Error("Both ratio parts must be positive numbers.");
  }
  const intA = Math.round(a);
  const intB = Math.round(b);
  const g = gcdTwo(intA, intB);
  const scaledHeight =
    scaleWidthTo && scaleWidthTo > 0 ? Number(((scaleWidthTo * b) / a).toFixed(2)) : null;
  return {
    simplified: `${intA / g}:${intB / g}`,
    decimal: Number((a / b).toFixed(4)),
    scaledHeight,
  };
}

export function calculateResolutionSpecs(width: number, height: number) {
  if (width <= 0 || height <= 0) throw new Error("Width and height must be positive.");
  const totalPixels = Math.round(width * height);
  const ratio = simplifyRatio(width, height);
  return {
    totalPixels,
    megapixels: Number((totalPixels / 1_000_000).toFixed(2)),
    aspectRatio: ratio.simplified,
    tier:
      width >= 3840
        ? "4K Ultra HD+"
        : width >= 2560
          ? "QHD / 1440p+"
          : width >= 1920
            ? "Full HD 1080p+"
            : width >= 1280
              ? "HD 720p+"
              : "Standard",
  };
}

export function calculateExponentAndRoot(base: number, exponent: number) {
  if (!Number.isFinite(base) || !Number.isFinite(exponent)) {
    throw new Error("Enter valid numbers for base and exponent.");
  }
  const power = Math.pow(base, exponent);
  const nthRoot =
    exponent !== 0 && (base >= 0 || Math.abs(exponent % 2) === 1)
      ? Math.pow(base, 1 / exponent)
      : NaN;
  return { power, nthRoot, sqrt: base >= 0 ? Math.sqrt(base) : NaN, cbrt: Math.cbrt(base) };
}

export function calculateExactFactorial(n: number): { exact: string; digitCount: number } {
  if (!Number.isInteger(n) || n < 0 || n > 500) {
    throw new Error("Enter an integer between 0 and 500.");
  }
  let acc = 1n;
  for (let i = 2n; i <= BigInt(n); i++) acc *= i;
  const exact = acc.toString();
  return { exact, digitCount: exact.length };
}

export function calculateFractionOp(
  n1: number,
  d1: number,
  op: "+" | "-" | "*" | "/",
  n2: number,
  d2: number
) {
  if (
    d1 === 0 ||
    d2 === 0 ||
    !Number.isInteger(n1) ||
    !Number.isInteger(d1) ||
    !Number.isInteger(n2) ||
    !Number.isInteger(d2)
  ) {
    throw new Error("Enter whole integers and non-zero denominators.");
  }
  let num = 0;
  let den = d1 * d2;
  switch (op) {
    case "+":
      num = n1 * d2 + n2 * d1;
      break;
    case "-":
      num = n1 * d2 - n2 * d1;
      break;
    case "*":
      num = n1 * n2;
      break;
    case "/":
      if (n2 === 0) throw new Error("Cannot divide by a fraction equal to zero.");
      num = n1 * d2;
      den = d1 * n2;
      break;
  }
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcdTwo(num, den);
  const rNum = num / g;
  const rDen = den / g;
  return {
    numerator: rNum,
    denominator: rDen,
    formatted: rDen === 1 ? String(rNum) : `${rNum}/${rDen}`,
    decimal: Number((rNum / rDen).toFixed(6)),
  };
}

export function calculateGcdLcmList(input: string) {
  const nums = parseNumberList(input).map((n) => Math.abs(Math.round(n)));
  if (nums.some((n) => n === 0)) throw new Error("Enter positive integers for GCD & LCM.");
  let g = nums[0];
  let l = nums[0];
  for (let i = 1; i < nums.length; i++) {
    g = gcdTwo(g, nums[i]);
    l = (l * nums[i]) / gcdTwo(l, nums[i]);
  }
  return { gcd: g, lcm: l };
}

export function calculateLogarithms(value: number, customBase = 10) {
  if (value <= 0 || customBase <= 0 || customBase === 1) {
    throw new Error("Value must be > 0 and base must be > 0 (not 1).");
  }
  return {
    naturalLog: Number(Math.log(value).toFixed(6)),
    log10: Number(Math.log10(value).toFixed(6)),
    log2: Number(Math.log2(value).toFixed(6)),
    customLog: Number((Math.log(value) / Math.log(customBase)).toFixed(6)),
  };
}

export function calculateModuloValue(dividend: number, divisor: number) {
  if (!Number.isFinite(dividend) || !Number.isFinite(divisor) || divisor === 0) {
    throw new Error("Divisor cannot be zero.");
  }
  return {
    remainder: dividend % divisor,
    euclideanMod: ((dividend % divisor) + Math.abs(divisor)) % Math.abs(divisor),
    quotient: Math.trunc(dividend / divisor),
  };
}

export function analyzePrime(n: number): {
  isPrime: boolean;
  factors: number[];
  nextPrime: number;
} {
  if (!Number.isInteger(n) || n < 0 || n > 10_000_000_000) {
    throw new Error("Enter a non-negative integer up to 10,000,000,000.");
  }
  const checkPrime = (x: number): boolean => {
    if (x < 2) return false;
    if (x === 2 || x === 3) return true;
    if (x % 2 === 0 || x % 3 === 0) return false;
    for (let i = 5; i * i <= x; i += 6) {
      if (x % i === 0 || x % (i + 2) === 0) return false;
    }
    return true;
  };
  const factors: number[] = [];
  if (n >= 2) {
    let rem = n;
    for (let d = 2; d * d <= rem; d++) {
      while (rem % d === 0) {
        factors.push(d);
        rem = Math.floor(rem / d);
      }
    }
    if (rem > 1) factors.push(rem);
  }
  let nextPrime = n < 2 ? 2 : n + 1;
  while (!checkPrime(nextPrime)) nextPrime++;
  return { isPrime: checkPrime(n), factors, nextPrime };
}

export function solveQuadratic(a: number, b: number, c: number) {
  if (a === 0 || !Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    throw new Error("Coefficient 'a' must be a non-zero number.");
  }
  const discriminant = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;
  if (discriminant > 0) {
    const sqrtD = Math.sqrt(discriminant);
    return {
      type: "two-real" as const,
      discriminant,
      roots: [
        Number(((-b + sqrtD) / (2 * a)).toFixed(4)),
        Number(((-b - sqrtD) / (2 * a)).toFixed(4)),
      ],
      rootsText: `x₁ = ${Number(((-b + sqrtD) / (2 * a)).toFixed(4))}, x₂ = ${Number(((-b - sqrtD) / (2 * a)).toFixed(4))}`,
      vertex: `(${Number(vertexX.toFixed(3))}, ${Number(vertexY.toFixed(3))})`,
    };
  }
  if (discriminant === 0) {
    const r = Number((-b / (2 * a)).toFixed(4));
    return {
      type: "one-real" as const,
      discriminant,
      roots: [r],
      rootsText: `x = ${r} (repeated root)`,
      vertex: `(${Number(vertexX.toFixed(3))}, ${Number(vertexY.toFixed(3))})`,
    };
  }
  const real = Number((-b / (2 * a)).toFixed(4));
  const imag = Number((Math.sqrt(-discriminant) / Math.abs(2 * a)).toFixed(4));
  return {
    type: "complex" as const,
    discriminant,
    roots: [],
    rootsText: `${real} + ${imag}i, ${real} - ${imag}i`,
    vertex: `(${Number(vertexX.toFixed(3))}, ${Number(vertexY.toFixed(3))})`,
  };
}

/** CSP-safe recursive-descent scientific math parser (never uses eval or new Function). */
export function evaluateScientificExpression(expression: string): number {
  const tokens: Array<{ type: "num" | "id" | "op" | "paren"; val: string }> = [];
  let i = 0;
  const src = expression.trim();
  if (!src) throw new Error("Enter a math expression to calculate.");

  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < src.length && /[0-9.]/.test(src[i])) numStr += src[i++];
      if (Number.isNaN(Number(numStr))) throw new Error(`Invalid number "${numStr}".`);
      tokens.push({ type: "num", val: numStr });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < src.length && /[a-zA-Z0-9]/.test(src[i])) id += src[i++];
      tokens.push({ type: "id", val: id.toLowerCase() });
      continue;
    }
    if ("+-*/^%".includes(ch)) {
      tokens.push({ type: "op", val: ch });
      i++;
      continue;
    }
    if ("()".includes(ch)) {
      tokens.push({ type: "paren", val: ch });
      i++;
      continue;
    }
    throw new Error(`Unsupported character "${ch}" in expression.`);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseExpr = (): number => {
    let val = parseTerm();
    while (peek()?.type === "op" && (peek().val === "+" || peek().val === "-")) {
      const op = consume().val;
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (
      peek()?.type === "op" &&
      (peek().val === "*" || peek().val === "/" || peek().val === "%")
    ) {
      const op = consume().val;
      const right = parsePower();
      if (op === "*") val *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero.");
        val /= right;
      } else {
        if (right === 0) throw new Error("Modulo by zero.");
        val %= right;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek()?.type === "op" && peek().val === "^") {
      consume();
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek()?.type === "op" && peek().val === "-") {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === "op" && peek().val === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  };

  const FNS: Record<string, (x: number) => number> = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    sqrt: (x) => {
      if (x < 0) throw new Error("Square root of a negative number is not real.");
      return Math.sqrt(x);
    },
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10,
    log2: Math.log2,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    exp: Math.exp,
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression.");
    if (tok.type === "num") {
      consume();
      return Number(tok.val);
    }
    if (tok.type === "paren" && tok.val === "(") {
      consume();
      const inner = parseExpr();
      if (peek()?.val !== ")") throw new Error("Missing closing parenthesis ')'.");
      consume();
      return inner;
    }
    if (tok.type === "id") {
      consume();
      if (tok.val === "pi") return Math.PI;
      if (tok.val === "e") return Math.E;
      if (FNS[tok.val]) {
        if (peek()?.val !== "(") throw new Error(`Expected '(' after function ${tok.val}.`);
        consume();
        const arg = parseExpr();
        if (peek()?.val !== ")") throw new Error(`Missing ')' after ${tok.val}(...).`);
        consume();
        return FNS[tok.val](arg);
      }
      throw new Error(`Unknown function or constant "${tok.val}".`);
    }
    throw new Error(`Unexpected token "${tok.val}".`);
  };

  const result = parseExpr();
  if (pos < tokens.length) throw new Error(`Unexpected token "${tokens[pos].val}".`);
  if (!Number.isFinite(result)) throw new Error("Expression result is not finite.");
  return Number(result.toFixed(10));
}

const ROMAN_PAIRS: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function convertRomanNumerals(input: string): string {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed) throw new Error("Enter a number (1–3999) or Roman numeral (e.g. XIV).");
  if (/^\d+$/.test(trimmed)) {
    let n = Number(trimmed);
    if (n < 1 || n > 3999) throw new Error("Standard Roman numerals cover 1 through 3999.");
    let out = "";
    for (const [val, sym] of ROMAN_PAIRS) {
      while (n >= val) {
        out += sym;
        n -= val;
      }
    }
    return out;
  }
  const MAP: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  if (!/^[IVXLCDM]+$/.test(trimmed)) throw new Error("Invalid Roman numeral characters.");
  let total = 0;
  for (let i = 0; i < trimmed.length; i++) {
    const curr = MAP[trimmed[i]];
    const next = MAP[trimmed[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  if (total < 1 || total > 3999 || convertRomanNumerals(String(total)) !== trimmed) {
    throw new Error(`"${input.trim()}" is not a valid canonical Roman numeral.`);
  }
  return String(total);
}

const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion"];

function chunkBelow1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} hundred`);
    n %= 100;
  }
  if (n >= 20) {
    const t = TENS[Math.floor(n / 10)];
    const r = n % 10;
    parts.push(r > 0 ? `${t}-${ONES[r]}` : t);
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

export function integerToWords(n: number): string {
  if (!Number.isSafeInteger(n)) throw new Error("Enter a safe whole integer.");
  if (n === 0) return "zero";
  if (n < 0) return `minus ${integerToWords(-n)}`;
  const groups: string[] = [];
  let rem = n;
  let scaleIdx = 0;
  while (rem > 0) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      const words = chunkBelow1000(chunk);
      groups.unshift(SCALES[scaleIdx] ? `${words} ${SCALES[scaleIdx]}` : words);
    }
    rem = Math.floor(rem / 1000);
    scaleIdx++;
  }
  return groups.join(" ");
}

export function formatChequeAmountInWords(
  amount: number,
  unitLabel: "dollars" | "euros" | "pounds" | "rupees" = "dollars"
): string {
  if (!Number.isFinite(amount) || amount < 0 || amount > 999_999_999_999) {
    throw new Error("Enter a non-negative monetary amount.");
  }
  const rounded = Math.round(amount * 100);
  const whole = Math.floor(rounded / 100);
  const sub = rounded % 100;
  const subUnit = unitLabel === "rupees" ? "paise" : unitLabel === "pounds" ? "pence" : "cents";
  const wholeText = integerToWords(whole);
  const capitalized = wholeText.charAt(0).toUpperCase() + wholeText.slice(1);
  return sub > 0
    ? `${capitalized} ${unitLabel} and ${integerToWords(sub)} ${subUnit} only`
    : `${capitalized} ${unitLabel} only`;
}
