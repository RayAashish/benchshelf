function parseIsoDateStrict(dateStr: string): Date {
  const m = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error("Enter a valid date in YYYY-MM-DD format.");
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    throw new Error("That calendar date does not exist.");
  }
  return dt;
}

function toIsoDate(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function calculateAgeDetails(birthDateIso: string, asOfIso?: string) {
  const dob = parseIsoDateStrict(birthDateIso);
  const today = asOfIso
    ? parseIsoDateStrict(asOfIso)
    : parseIsoDateStrict(new Date().toISOString().slice(0, 10));
  if (dob.getTime() > today.getTime()) {
    throw new Error("Birth date cannot be in the future.");
  }

  let years = today.getUTCFullYear() - dob.getUTCFullYear();
  let months = today.getUTCMonth() - dob.getUTCMonth();
  let days = today.getUTCDate() - dob.getUTCDate();
  if (days < 0) {
    months--;
    const prevMonthLast = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0)
    ).getUTCDate();
    days += prevMonthLast;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const totalDays = Math.round((today.getTime() - dob.getTime()) / 86400000);
  const nextBdayYear =
    today.getUTCMonth() > dob.getUTCMonth() ||
    (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() >= dob.getUTCDate())
      ? today.getUTCFullYear() + 1
      : today.getUTCFullYear();
  const nextBday = new Date(Date.UTC(nextBdayYear, dob.getUTCMonth(), dob.getUTCDate()));
  const daysToNextBirthday = Math.round((nextBday.getTime() - today.getTime()) / 86400000);

  return {
    years,
    months,
    days,
    totalDays,
    daysToNextBirthday,
    bornDayOfWeek: WEEKDAYS[dob.getUTCDay()],
  };
}

export function calculateDateDiff(startIso: string, endIso: string) {
  const start = parseIsoDateStrict(startIso);
  const end = parseIsoDateStrict(endIso);
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  const absDays = Math.abs(diffDays);
  return {
    totalDays: diffDays,
    weeks: Number((absDays / 7).toFixed(2)),
    approxMonths: Number((absDays / 30.436875).toFixed(2)),
    startWeekday: WEEKDAYS[start.getUTCDay()],
    endWeekday: WEEKDAYS[end.getUTCDay()],
  };
}

export function addCalendarSpan(
  startIso: string,
  amount: number,
  unit: "days" | "weeks" | "months" | "years"
) {
  const dt = parseIsoDateStrict(startIso);
  if (!Number.isInteger(amount))
    throw new Error("Enter a whole integer amount to add or subtract.");
  if (unit === "days") dt.setUTCDate(dt.getUTCDate() + amount);
  else if (unit === "weeks") dt.setUTCDate(dt.getUTCDate() + amount * 7);
  else if (unit === "months") dt.setUTCMonth(dt.getUTCMonth() + amount);
  else dt.setUTCFullYear(dt.getUTCFullYear() + amount);

  return {
    resultDate: toIsoDate(dt),
    dayOfWeek: WEEKDAYS[dt.getUTCDay()],
  };
}

export function countWorkingDaysBetween(startIso: string, endIso: string, excludeDatesCsv = "") {
  let start = parseIsoDateStrict(startIso);
  let end = parseIsoDateStrict(endIso);
  if (end.getTime() < start.getTime()) {
    const tmp = start;
    start = end;
    end = tmp;
  }
  const holidays = new Set(
    excludeDatesCsv
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
  );
  let totalDays = 0;
  let workingDays = 0;
  let weekendDays = 0;
  const cursor = new Date(start.getTime());
  while (cursor.getTime() <= end.getTime()) {
    totalDays++;
    const day = cursor.getUTCDay();
    const iso = toIsoDate(cursor);
    if (day === 0 || day === 6 || holidays.has(iso)) {
      if (day === 0 || day === 6) weekendDays++;
    } else {
      workingDays++;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (totalDays > 50_000) throw new Error("Date range exceeds 50,000 days.");
  }
  return { totalDays, workingDays, weekendDays };
}

export function getIsoWeekInfo(dateIso: string) {
  const dt = parseIsoDateStrict(dateIso);
  const copy = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  copy.setUTCDate(copy.getUTCDate() + 4 - (copy.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const jan1 = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((dt.getTime() - jan1.getTime()) / 86400000) + 1;
  const yr = dt.getUTCFullYear();
  const isLeapYear = (yr % 4 === 0 && yr % 100 !== 0) || yr % 400 === 0;
  return {
    isoWeek: weekNumber,
    isoYear: copy.getUTCFullYear(),
    dayOfYear,
    dayOfWeek: WEEKDAYS[dt.getUTCDay()],
    isLeapYear,
  };
}

export function parseDurationToSeconds(text: string): number {
  const parts = text.trim().split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error("Enter duration as HH:MM:SS or MM:SS (for example 01:25:30).");
  }
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

export function formatSecondsToDuration(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? "-" : "";
  const abs = Math.round(Math.abs(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function calculateDurationMath(durA: string, op: "add" | "sub", durB: string) {
  const a = parseDurationToSeconds(durA);
  const b = parseDurationToSeconds(durB);
  const res = op === "add" ? a + b : a - b;
  return {
    totalSeconds: res,
    formatted: formatSecondsToDuration(res),
    decimalHours: Number((res / 3600).toFixed(3)),
  };
}

export function calculateClockTimeShift(startHhMm: string, addHours: number, addMinutes: number) {
  const m = startHhMm.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) throw new Error("Enter start time as HH:MM (24-hour clock).");
  const startMins = Number(m[1]) * 60 + Number(m[2]);
  const delta = Math.round(addHours * 60 + addMinutes);
  const raw = startMins + delta;
  const wrapped = ((raw % 1440) + 1440) % 1440;
  const dayOffset = Math.floor(raw / 1440);
  const hh = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const mm = String(wrapped % 60).padStart(2, "0");
  return {
    resultTime: `${hh}:${mm}`,
    dayShiftLabel:
      dayOffset === 0 ? "Same day" : dayOffset > 0 ? `+${dayOffset} day(s)` : `${dayOffset} day(s)`,
  };
}

export function formatIsoFormats(input: string) {
  const trimmed = input.trim();
  const dt = trimmed ? new Date(trimmed) : new Date();
  if (Number.isNaN(dt.getTime())) {
    throw new Error("Could not parse that date/time string.");
  }
  return {
    utcIso: dt.toISOString(),
    dateOnly: dt.toISOString().slice(0, 10),
    rfc2822: dt.toUTCString(),
    unixSeconds: Math.floor(dt.getTime() / 1000),
    unixMillis: dt.getTime(),
  };
}

export function describeRelativeTime(targetIso: string, referenceIso?: string): string {
  const target = new Date(targetIso.trim());
  const ref = referenceIso?.trim() ? new Date(referenceIso.trim()) : new Date();
  if (Number.isNaN(target.getTime()) || Number.isNaN(ref.getTime())) {
    throw new Error("Enter valid dates or ISO timestamps.");
  }
  const diffSec = Math.round((target.getTime() - ref.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(diffSec, "second");
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 2592000) return rtf.format(Math.round(diffSec / 86400), "day");
  if (abs < 31536000) return rtf.format(Math.round(diffSec / 2592000), "month");
  return rtf.format(Math.round(diffSec / 31536000), "year");
}

export const WORLD_TIME_ZONES = [
  { id: "UTC", label: "UTC (Coordinated Universal Time)" },
  { id: "America/New_York", label: "New York (ET)" },
  { id: "America/Chicago", label: "Chicago (CT)" },
  { id: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { id: "Europe/London", label: "London (GMT/BST)" },
  { id: "Europe/Paris", label: "Paris / Berlin (CET)" },
  { id: "Asia/Dubai", label: "Dubai (GST)" },
  { id: "Asia/Kolkata", label: "India (IST)" },
  { id: "Asia/Singapore", label: "Singapore (SGT)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)" },
  { id: "Australia/Sydney", label: "Sydney (AET)" },
];

function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour) % 24,
    Number(map.minute),
    Number(map.second)
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function convertBetweenTimezones(localDateTime: string, fromZone: string, toZone: string) {
  const m = localDateTime.trim().match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})$/);
  if (!m) throw new Error("Enter date and time as YYYY-MM-DD HH:MM.");
  const roughUtc = new Date(
    Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), 0)
  );
  const offsetFrom = getTimeZoneOffsetMinutes(roughUtc, fromZone);
  const actualUtc = new Date(roughUtc.getTime() - offsetFrom * 60000);
  const formattedTarget = new Intl.DateTimeFormat("en-US", {
    timeZone: toZone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(actualUtc);
  return {
    utcIso: actualUtc.toISOString(),
    targetFormatted: formattedTarget,
  };
}

export function getWorldClockRows(date = new Date()) {
  return WORLD_TIME_ZONES.map((z) => ({
    ...z,
    formatted: new Intl.DateTimeFormat("en-US", {
      timeZone: z.id,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date),
  }));
}

export function calculateBmi(weightKg: number, heightCm: number) {
  if (weightKg <= 0 || heightCm <= 0) throw new Error("Weight and height must be positive.");
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  const category =
    bmi < 18.5
      ? "Underweight"
      : bmi < 25
        ? "Healthy range"
        : bmi < 30
          ? "Overweight"
          : "Obesity range";
  return {
    bmi,
    category,
    healthyMinKg: Number((18.5 * heightM * heightM).toFixed(1)),
    healthyMaxKg: Number((24.9 * heightM * heightM).toFixed(1)),
  };
}

export function calculateTdee(
  sex: "female" | "male",
  age: number,
  heightCm: number,
  weightKg: number,
  activityFactor = 1.55
) {
  if (age <= 0 || heightCm <= 0 || weightKg <= 0) {
    throw new Error("Age, height, and weight must be positive.");
  }
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const maintenance = Math.round(bmr * activityFactor);
  return {
    bmr: Math.round(bmr),
    maintenance,
    mildDeficit: Math.max(1200, maintenance - 350),
    mildSurplus: maintenance + 300,
  };
}

export function calculatePace(distanceKm: number, totalMinutes: number) {
  if (distanceKm <= 0 || totalMinutes <= 0) {
    throw new Error("Distance and time must be greater than zero.");
  }
  const minPerKm = totalMinutes / distanceKm;
  const minPerMile = minPerKm * 1.609344;
  const formatPace = (m: number) => {
    const mins = Math.floor(m);
    const secs = Math.round((m - mins) * 60);
    return `${mins}:${String(secs % 60).padStart(2, "0")}`;
  };
  return {
    pacePerKm: `${formatPace(minPerKm)} /km`,
    pacePerMile: `${formatPace(minPerMile)} /mi`,
    speedKph: Number((distanceKm / (totalMinutes / 60)).toFixed(2)),
    halfMarathonEstimate: formatSecondsToDuration(minPerKm * 21.0975 * 60),
    marathonEstimate: formatSecondsToDuration(minPerKm * 42.195 * 60),
  };
}
