export interface TimestampConversion {
  unixSeconds: number;
  unixMillis: number;
  isoUtc: string;
  localReadable: string;
  utcReadable: string;
}

export function convertTimestampInput(raw: string): TimestampConversion {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Please enter a Unix timestamp or date string.");
  }

  let date: Date;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      throw new Error("That timestamp number is out of range.");
    }
    // Heuristic: >= 1e12 (or <= -1e12) is milliseconds; smaller magnitudes are seconds
    const millis = Math.abs(num) >= 1e12 ? num : num * 1000;
    date = new Date(millis);
  } else {
    date = new Date(trimmed);
  }

  if (Number.isNaN(date.getTime())) {
    throw new Error(
      "Could not understand that date or timestamp. Try 1700000000 or 2026-01-15T12:00:00Z."
    );
  }

  const ms = date.getTime();
  return {
    unixSeconds: Math.floor(ms / 1000),
    unixMillis: ms,
    isoUtc: date.toISOString(),
    localReadable: date.toLocaleString(),
    utcReadable: date.toUTCString(),
  };
}
