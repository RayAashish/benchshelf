import { useEffect, useId, useMemo, useState } from "react";
import {
  addCalendarSpan,
  calculateAgeDetails,
  calculateBmi,
  calculateClockTimeShift,
  calculateDateDiff,
  calculateDurationMath,
  calculatePace,
  calculateTdee,
  convertBetweenTimezones,
  countWorkingDaysBetween,
  describeRelativeTime,
  formatIsoFormats,
  getIsoWeekInfo,
  getWorldClockRows,
  WORLD_TIME_ZONES,
} from "../engines/dateTimeEngine";
import {
  calculateCagr,
  calculateCompoundInterest,
  calculateElectricityUsageCost,
  calculateFreelanceRate,
  calculateFuelTripCost,
  calculateInflationImpact,
  calculateLoanBreakdown,
  calculateMortgageBreakdown,
  calculateRoi,
  calculateRuleOf72,
  calculateSalaryConversion,
  calculateSavingsGoal,
  calculateSimpleInterest,
  calculateSip,
  calculateSplitBill,
  calculateTipSplit,
  calculateVatTax,
  compareUnitPrices,
} from "../engines/financeEngine";
import { saveOutputFile } from "../runtime/fileTypes";
import {
  analyzePrime,
  calculateAverageStats,
  calculateExactFactorial,
  calculateExponentAndRoot,
  calculateFractionOp,
  calculateGcdLcmList,
  calculateLogarithms,
  calculateModuloValue,
  calculatePercentageChangeValue,
  calculateResolutionSpecs,
  calculateWeightedAverage,
  convertRomanNumerals,
  convertUnitValue,
  formatChequeAmountInWords,
  integerToWords,
  simplifyRatio,
  solveProportionValue,
  solveQuadratic,
  TEMPERATURE_UNITS,
  UNIT_DEFINITIONS,
  type UnitCategory,
} from "../engines/utilitiesMathEngine";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

const UNIT_TOOL_CATEGORIES: Record<string, UnitCategory> = {
  "area-converter": "area",
  "bytes-converter": "data",
  "length-converter": "length",
  "speed-converter": "speed",
  "temperature-converter": "temperature",
  "volume-converter": "volume",
  "weight-converter": "weight",
};

interface FieldSpec {
  id: string;
  label: string;
  kind: "number" | "text" | "textarea" | "date";
  defaultVal: string | number;
  step?: string;
}

const DEFAULTS: Record<string, FieldSpec[]> = {
  // Finance (18)
  "cagr-calculator": [
    { id: "a", label: "Starting value ($)", kind: "number", defaultVal: 10000 },
    { id: "b", label: "Ending value ($)", kind: "number", defaultVal: 18500 },
    { id: "c", label: "Number of years", kind: "number", defaultVal: 5 },
  ],
  "compound-interest": [
    { id: "a", label: "Starting principal ($)", kind: "number", defaultVal: 5000 },
    { id: "b", label: "Annual rate (%)", kind: "number", defaultVal: 7, step: "0.1" },
    { id: "c", label: "Years", kind: "number", defaultVal: 10 },
    { id: "d", label: "Compounds per year (12 = monthly)", kind: "number", defaultVal: 12 },
  ],
  "simple-interest": [
    { id: "a", label: "Principal ($)", kind: "number", defaultVal: 2000 },
    { id: "b", label: "Annual rate (%)", kind: "number", defaultVal: 6, step: "0.1" },
    { id: "c", label: "Years", kind: "number", defaultVal: 4 },
  ],
  "sip-calculator": [
    { id: "a", label: "Monthly investment ($)", kind: "number", defaultVal: 300 },
    { id: "b", label: "Expected annual return (%)", kind: "number", defaultVal: 10, step: "0.1" },
    { id: "c", label: "Years", kind: "number", defaultVal: 15 },
  ],
  "loan-calculator": [
    { id: "a", label: "Loan principal ($)", kind: "number", defaultVal: 25000 },
    { id: "b", label: "Annual interest (%)", kind: "number", defaultVal: 6.5, step: "0.1" },
    { id: "c", label: "Loan term (years)", kind: "number", defaultVal: 5 },
  ],
  "mortgage-calculator": [
    { id: "a", label: "Home price ($)", kind: "number", defaultVal: 400000 },
    { id: "b", label: "Down payment ($)", kind: "number", defaultVal: 80000 },
    { id: "c", label: "Interest rate (%)", kind: "number", defaultVal: 6.2, step: "0.1" },
    { id: "d", label: "Loan years", kind: "number", defaultVal: 30 },
  ],
  "roi-calculator": [
    { id: "a", label: "Amount invested ($)", kind: "number", defaultVal: 4000 },
    { id: "b", label: "Amount returned ($)", kind: "number", defaultVal: 5400 },
  ],
  "rule-of-72": [
    {
      id: "a",
      label: "Annual growth / return rate (%)",
      kind: "number",
      defaultVal: 8,
      step: "0.1",
    },
  ],
  "savings-goal": [
    { id: "a", label: "Savings target ($)", kind: "number", defaultVal: 20000 },
    { id: "b", label: "Already saved ($)", kind: "number", defaultVal: 3000 },
    { id: "c", label: "Annual rate (%)", kind: "number", defaultVal: 4.5, step: "0.1" },
    { id: "d", label: "Years to goal", kind: "number", defaultVal: 3 },
  ],
  "inflation-calculator": [
    { id: "a", label: "Amount today ($)", kind: "number", defaultVal: 1000 },
    { id: "b", label: "Annual inflation rate (%)", kind: "number", defaultVal: 3, step: "0.1" },
    { id: "c", label: "Years ahead", kind: "number", defaultVal: 10 },
  ],
  "salary-calculator": [
    { id: "a", label: "Pay amount ($)", kind: "number", defaultVal: 40 },
    { id: "b", label: "Hours per week", kind: "number", defaultVal: 40 },
    { id: "c", label: "Weeks per year", kind: "number", defaultVal: 52 },
  ],
  "freelance-rate-calculator": [
    { id: "a", label: "Target annual take-home ($)", kind: "number", defaultVal: 85000 },
    { id: "b", label: "Annual overhead expenses ($)", kind: "number", defaultVal: 6000 },
    { id: "c", label: "Tax reserve (%)", kind: "number", defaultVal: 25 },
    { id: "d", label: "Billable hours/week", kind: "number", defaultVal: 28 },
  ],
  "tip-calculator": [
    { id: "a", label: "Bill subtotal ($)", kind: "number", defaultVal: 68 },
    { id: "b", label: "Tip (%)", kind: "number", defaultVal: 18 },
    { id: "c", label: "People splitting", kind: "number", defaultVal: 2 },
  ],
  "split-bill": [
    { id: "a", label: "Bill before tax ($)", kind: "number", defaultVal: 96 },
    { id: "b", label: "Tax (%)", kind: "number", defaultVal: 8, step: "0.1" },
    { id: "c", label: "Tip (%)", kind: "number", defaultVal: 18 },
    { id: "d", label: "Number of people", kind: "number", defaultVal: 4 },
  ],
  "unit-price": [
    { id: "a", label: "Option A price ($)", kind: "number", defaultVal: 4.5, step: "0.01" },
    { id: "b", label: "Option A size (g / ml / count)", kind: "number", defaultVal: 500 },
    { id: "c", label: "Option B price ($)", kind: "number", defaultVal: 7.2, step: "0.01" },
    { id: "d", label: "Option B size (g / ml / count)", kind: "number", defaultVal: 900 },
  ],
  "vat-calculator": [
    { id: "a", label: "Amount ($)", kind: "number", defaultVal: 100, step: "0.01" },
    { id: "b", label: "VAT / GST / Sales Tax (%)", kind: "number", defaultVal: 20, step: "0.1" },
  ],
  "electricity-cost-calculator": [
    { id: "a", label: "Appliance power (Watts)", kind: "number", defaultVal: 1500 },
    { id: "b", label: "Hours used per day", kind: "number", defaultVal: 4, step: "0.5" },
    {
      id: "c",
      label: "Electricity price ($ per kWh)",
      kind: "number",
      defaultVal: 0.16,
      step: "0.01",
    },
  ],
  "fuel-cost-calculator": [
    { id: "a", label: "Trip distance (km)", kind: "number", defaultVal: 320 },
    { id: "b", label: "Fuel use (L / 100 km)", kind: "number", defaultVal: 7.5, step: "0.1" },
    { id: "c", label: "Fuel price ($ per liter)", kind: "number", defaultVal: 1.55, step: "0.01" },
  ],
  // Date / Time (10 + world-clock)
  "age-calculator": [
    { id: "t1", label: "Birth date (YYYY-MM-DD)", kind: "date", defaultVal: "1996-05-14" },
    { id: "t2", label: "As of date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-03-15" },
  ],
  "date-difference": [
    { id: "t1", label: "Start date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-01-01" },
    { id: "t2", label: "End date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-12-31" },
  ],
  "add-days": [
    { id: "t1", label: "Start date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-03-15" },
    { id: "a", label: "Amount to add (negative subtracts)", kind: "number", defaultVal: 45 },
  ],
  "working-days": [
    { id: "t1", label: "Start date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-03-01" },
    { id: "t2", label: "End date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-03-31" },
    {
      id: "t3",
      label: "Optional holiday dates (comma separated YYYY-MM-DD)",
      kind: "text",
      defaultVal: "",
    },
  ],
  "week-number": [{ id: "t1", label: "Date (YYYY-MM-DD)", kind: "date", defaultVal: "2026-03-15" }],
  "duration-calculator": [
    { id: "t1", label: "Duration A (HH:MM:SS)", kind: "text", defaultVal: "01:45:20" },
    { id: "t2", label: "Duration B (HH:MM:SS)", kind: "text", defaultVal: "00:35:50" },
  ],
  "time-calculator": [
    { id: "t1", label: "Start clock time (HH:MM)", kind: "text", defaultVal: "09:30" },
    { id: "a", label: "Add hours", kind: "number", defaultVal: 6 },
    { id: "b", label: "Add minutes", kind: "number", defaultVal: 45 },
  ],
  "iso-8601-formatter": [
    { id: "t1", label: "Date / timestamp input", kind: "text", defaultVal: "2026-03-15T14:30:00Z" },
  ],
  "relative-time": [
    { id: "t1", label: "Target date / time", kind: "text", defaultVal: "2026-04-01T12:00:00Z" },
    { id: "t2", label: "Reference date / time", kind: "text", defaultVal: "2026-03-15T12:00:00Z" },
  ],
  "timezone-converter": [
    {
      id: "t1",
      label: "Local date & time (YYYY-MM-DD HH:MM)",
      kind: "text",
      defaultVal: "2026-03-15 14:00",
    },
  ],
  // Health / Pace (3)
  "bmi-calculator": [
    { id: "a", label: "Weight (kg)", kind: "number", defaultVal: 68, step: "0.1" },
    { id: "b", label: "Height (cm)", kind: "number", defaultVal: 172, step: "0.5" },
  ],
  "calorie-calculator": [
    { id: "a", label: "Age (years)", kind: "number", defaultVal: 30 },
    { id: "b", label: "Height (cm)", kind: "number", defaultVal: 172 },
    { id: "c", label: "Weight (kg)", kind: "number", defaultVal: 68 },
    {
      id: "d",
      label: "Activity multiplier (1.2 sedentary – 1.725 active)",
      kind: "number",
      defaultVal: 1.55,
      step: "0.05",
    },
  ],
  "pace-calculator": [
    { id: "a", label: "Distance (km)", kind: "number", defaultVal: 10, step: "0.1" },
    { id: "b", label: "Total run time (minutes)", kind: "number", defaultVal: 52, step: "0.5" },
  ],
  // Math & Numbers (18)
  "average-calculator": [
    {
      id: "ta",
      label: "Numbers (spaces, commas, or newlines)",
      kind: "textarea",
      defaultVal: "12, 18, 24, 18, 30",
    },
  ],
  "weighted-average": [
    {
      id: "ta",
      label: "Rows of 'value, weight' per line",
      kind: "textarea",
      defaultVal: "90, 0.4\n82, 0.35\n95, 0.25",
    },
  ],
  "percentage-change": [
    { id: "a", label: "Original value", kind: "number", defaultVal: 80 },
    { id: "b", label: "New value", kind: "number", defaultVal: 100 },
  ],
  "proportion-calculator": [
    { id: "a", label: "A (top-left)", kind: "number", defaultVal: 4 },
    { id: "b", label: "B (bottom-left)", kind: "number", defaultVal: 10 },
    { id: "c", label: "C (top-right)", kind: "number", defaultVal: 6 },
  ],
  "ratio-calculator": [
    { id: "a", label: "Left part", kind: "number", defaultVal: 1920 },
    { id: "b", label: "Right part", kind: "number", defaultVal: 1080 },
    { id: "c", label: "Scale left to (optional)", kind: "number", defaultVal: 1280 },
  ],
  "aspect-ratio": [
    { id: "a", label: "Width (px)", kind: "number", defaultVal: 1920 },
    { id: "b", label: "Height (px)", kind: "number", defaultVal: 1080 },
    { id: "c", label: "New width (optional)", kind: "number", defaultVal: 1280 },
  ],
  "resolution-calculator": [
    { id: "a", label: "Width (px)", kind: "number", defaultVal: 3840 },
    { id: "b", label: "Height (px)", kind: "number", defaultVal: 2160 },
  ],
  "exponent-calculator": [
    { id: "a", label: "Base", kind: "number", defaultVal: 2 },
    { id: "b", label: "Exponent", kind: "number", defaultVal: 10 },
  ],
  "factorial-calculator": [
    { id: "a", label: "Integer n (0 – 500)", kind: "number", defaultVal: 12 },
  ],
  "fraction-calculator": [
    { id: "a", label: "Numerator 1", kind: "number", defaultVal: 1 },
    { id: "b", label: "Denominator 1", kind: "number", defaultVal: 3 },
    { id: "c", label: "Numerator 2", kind: "number", defaultVal: 1 },
    { id: "d", label: "Denominator 2", kind: "number", defaultVal: 6 },
  ],
  "gcd-lcm": [
    {
      id: "t1",
      label: "Integers (space or comma separated)",
      kind: "text",
      defaultVal: "24, 36, 60",
    },
  ],
  "logarithm-calculator": [
    { id: "a", label: "Positive number (x)", kind: "number", defaultVal: 1024 },
    { id: "b", label: "Custom base", kind: "number", defaultVal: 2 },
  ],
  "modulo-calculator": [
    { id: "a", label: "Dividend", kind: "number", defaultVal: 47 },
    { id: "b", label: "Divisor", kind: "number", defaultVal: 5 },
  ],
  "prime-checker": [{ id: "a", label: "Whole integer to inspect", kind: "number", defaultVal: 97 }],
  "quadratic-solver": [
    { id: "a", label: "Coefficient a (x²)", kind: "number", defaultVal: 1 },
    { id: "b", label: "Coefficient b (x)", kind: "number", defaultVal: -5 },
    { id: "c", label: "Constant c", kind: "number", defaultVal: 6 },
  ],
  "roman-numerals": [
    { id: "t1", label: "Integer (1–3999) or Roman numeral", kind: "text", defaultVal: "2026" },
  ],
  "number-to-words": [{ id: "a", label: "Whole number", kind: "number", defaultVal: 4215 }],
  "amount-in-words": [
    { id: "a", label: "Amount (e.g. 1250.45)", kind: "number", defaultVal: 1250.45, step: "0.01" },
  ],
};

export function UtilitiesToolView({
  toolId,
  title,
  description,
}: {
  toolId: string;
  title: string;
  description: string;
}) {
  const uid = useId();
  const unitCat = UNIT_TOOL_CATEGORIES[toolId];

  // Unit converter state
  const unitList = useMemo(() => {
    if (!unitCat) return [];
    return unitCat === "temperature" ? TEMPERATURE_UNITS : UNIT_DEFINITIONS[unitCat];
  }, [unitCat]);

  const [unitVal, setUnitVal] = useState(10);
  const [fromUnit, setFromUnit] = useState(unitList[0]?.id ?? "");
  const [toUnit, setToUnit] = useState(unitList[1]?.id ?? unitList[0]?.id ?? "");

  // Fields state
  const specs = DEFAULTS[toolId] ?? [];
  const [vals, setVals] = useState<Record<string, string | number>>(() =>
    Object.fromEntries(specs.map((f) => [f.id, f.defaultVal]))
  );
  const [modeToggle, setModeToggle] = useState("default");
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("America/New_York");
  const [nowTick, setNowTick] = useState(() => new Date());

  useEffect(() => {
    const uCat = UNIT_TOOL_CATEGORIES[toolId];
    if (uCat) {
      const list = uCat === "temperature" ? TEMPERATURE_UNITS : UNIT_DEFINITIONS[uCat];
      setFromUnit(list[0]?.id ?? "");
      setToUnit(list[1]?.id ?? list[0]?.id ?? "");
      setUnitVal(uCat === "temperature" ? 25 : 10);
    }
    const nextSpecs = DEFAULTS[toolId] ?? [];
    setVals(Object.fromEntries(nextSpecs.map((f) => [f.id, f.defaultVal])));
    if (toolId === "salary-calculator") setModeToggle("hourly");
    else if (toolId === "vat-calculator") setModeToggle("add");
    else if (toolId === "add-days") setModeToggle("days");
    else if (toolId === "duration-calculator") setModeToggle("add");
    else if (toolId === "calorie-calculator") setModeToggle("female");
    else if (toolId === "fraction-calculator") setModeToggle("+");
    else if (toolId === "amount-in-words") setModeToggle("dollars");
    else setModeToggle("default");
  }, [toolId]);

  useEffect(() => {
    if (toolId !== "world-clock") return;
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, [toolId]);

  // 1. Live World Clock
  if (toolId === "world-clock") {
    const rows = getWorldClockRows(nowTick);
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-4">
          <StepLabel step={1} label="LOCAL CLOCKS ACROSS TIME ZONES" />
          <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            {rows.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-medium text-[var(--text)]">{r.label}</span>
                <span className="font-mono font-semibold text-[var(--text)]">{r.formatted}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-[var(--muted)]">
            Uses your computer&apos;s built-in time zone database — zero network requests.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 2. Unit converters
  if (unitCat) {
    let converted = 0;
    let convErr: string | null = null;
    try {
      if (fromUnit && toUnit) converted = convertUnitValue(unitCat, unitVal, fromUnit, toUnit);
    } catch (e) {
      convErr = e instanceof Error ? e.message : "Conversion error";
    }
    const outStr = Number(converted.toFixed(6)).toString();
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={convErr}>
        <div className="space-y-6">
          <StepLabel step={1} label="VALUE & UNITS" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs text-[var(--muted)]">
              <span>Amount</span>
              <input
                type="number"
                step="any"
                value={unitVal}
                onChange={(e) => setUnitVal(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="block text-xs text-[var(--muted)]">
              <span>From</span>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {unitList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-[var(--muted)]">
              <span>To</span>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {unitList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!convErr && <ResultBar headline={`${unitVal} ${fromUnit} = ${outStr} ${toUnit}`} />}
          <p className="text-center text-xs text-[var(--muted)]">
            Exact conversion computed on your computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 3. Schema-driven Finance / Date / Health / Math calculators
  let computed:
    { headline: string; cards: Array<{ label: string; value: string }> } | { error: string } = {
    headline: "",
    cards: [],
  };

  try {
    const n = (k: string) => Number(vals[k] ?? 0);
    const s = (k: string) => String(vals[k] ?? "");
    switch (toolId) {
      case "cagr-calculator": {
        const r = calculateCagr(n("a"), n("b"), n("c"));
        computed = {
          headline: `Annual growth (CAGR): ${r.cagrPercent}%`,
          cards: [
            { label: "CAGR", value: `${r.cagrPercent}%` },
            { label: "Total growth", value: `${r.totalGrowthPercent}%` },
          ],
        };
        break;
      }
      case "compound-interest": {
        const r = calculateCompoundInterest(n("a"), n("b"), n("c"), n("d"));
        computed = {
          headline: `Final balance: $${r.finalAmount}`,
          cards: [
            { label: "Future value", value: `$${r.finalAmount}` },
            { label: "Interest earned", value: `$${r.interestEarned}` },
          ],
        };
        break;
      }
      case "simple-interest": {
        const r = calculateSimpleInterest(n("a"), n("b"), n("c"));
        computed = {
          headline: `Total: $${r.totalAmount} ($${r.interest} interest)`,
          cards: [
            { label: "Interest", value: `$${r.interest}` },
            { label: "Total amount", value: `$${r.totalAmount}` },
          ],
        };
        break;
      }
      case "sip-calculator": {
        const r = calculateSip(n("a"), n("b"), n("c"));
        computed = {
          headline: `Future value: $${r.futureValue}`,
          cards: [
            { label: "Total invested", value: `$${r.invested}` },
            { label: "Estimated gains", value: `$${r.gains}` },
            { label: "Maturity value", value: `$${r.futureValue}` },
          ],
        };
        break;
      }
      case "loan-calculator": {
        const r = calculateLoanBreakdown(n("a"), n("b"), n("c"));
        computed = {
          headline: `Monthly payment: $${r.monthlyPayment}`,
          cards: [
            { label: "Monthly", value: `$${r.monthlyPayment}` },
            { label: "Total interest", value: `$${r.totalInterest}` },
            { label: "Total paid", value: `$${r.totalPayment}` },
          ],
        };
        break;
      }
      case "mortgage-calculator": {
        const r = calculateMortgageBreakdown(n("a"), n("b"), n("c"), n("d"));
        computed = {
          headline: `Monthly P&I: $${r.principalAndInterest}`,
          cards: [
            { label: "Loan amount", value: `$${r.loanAmount}` },
            { label: "Monthly P&I", value: `$${r.principalAndInterest}` },
            { label: "Total interest", value: `$${r.totalInterest}` },
          ],
        };
        break;
      }
      case "roi-calculator": {
        const r = calculateRoi(n("a"), n("b"));
        computed = {
          headline: `ROI: ${r.roiPercent}% ($${r.netProfit} gain)`,
          cards: [
            { label: "ROI", value: `${r.roiPercent}%` },
            { label: "Net gain", value: `$${r.netProfit}` },
          ],
        };
        break;
      }
      case "rule-of-72": {
        const r = calculateRuleOf72(n("a"));
        computed = {
          headline: `Doubles in ~${r.rule72Years} years`,
          cards: [
            { label: "Rule of 72", value: `${r.rule72Years} yrs` },
            { label: "Exact log formula", value: `${r.exactDoublingYears} yrs` },
          ],
        };
        break;
      }
      case "savings-goal": {
        const r = calculateSavingsGoal(n("a"), n("b"), n("c"), n("d"));
        computed = {
          headline: `Save $${r.monthlyContribution} per month`,
          cards: [{ label: "Monthly saving needed", value: `$${r.monthlyContribution}` }],
        };
        break;
      }
      case "inflation-calculator": {
        const r = calculateInflationImpact(n("a"), n("b"), n("c"));
        computed = {
          headline: `$${n("a")} today ≈ $${r.equivalentFutureCost} in ${n("c")} yrs`,
          cards: [
            { label: "Future equivalent", value: `$${r.equivalentFutureCost}` },
            { label: "Purchasing power", value: `$${r.futurePurchasingPower}` },
          ],
        };
        break;
      }
      case "salary-calculator": {
        const p = (
          ["hourly", "daily", "weekly", "monthly", "annual"].includes(modeToggle)
            ? modeToggle
            : "hourly"
        ) as "hourly" | "daily" | "weekly" | "monthly" | "annual";
        const r = calculateSalaryConversion(n("a"), p, n("b"), n("c"));
        computed = {
          headline: `Annual salary: $${r.annual}`,
          cards: [
            { label: "Hourly", value: `$${r.hourly}` },
            { label: "Monthly", value: `$${r.monthly}` },
            { label: "Annual", value: `$${r.annual}` },
          ],
        };
        break;
      }
      case "freelance-rate-calculator": {
        const r = calculateFreelanceRate(n("a"), n("b"), n("c"), n("d"), 48);
        computed = {
          headline: `Suggested hourly rate: $${r.hourlyRate}/hr`,
          cards: [
            { label: "Hourly rate", value: `$${r.hourlyRate}` },
            { label: "Day rate (8h)", value: `$${r.dayRate8Hr}` },
            { label: "Annual gross needed", value: `$${r.neededGrossRevenue}` },
          ],
        };
        break;
      }
      case "tip-calculator": {
        const r = calculateTipSplit(n("a"), n("b"), n("c"));
        computed = {
          headline: `Total: $${r.totalWithTip} ($${r.perPerson} each)`,
          cards: [
            { label: "Tip", value: `$${r.tipAmount}` },
            { label: "Total", value: `$${r.totalWithTip}` },
            { label: "Per person", value: `$${r.perPerson}` },
          ],
        };
        break;
      }
      case "split-bill": {
        const r = calculateSplitBill(n("a"), n("b"), n("c"), n("d"));
        computed = {
          headline: `Each person pays $${r.perPerson}`,
          cards: [
            { label: "Grand total", value: `$${r.grandTotal}` },
            { label: "Per person", value: `$${r.perPerson}` },
          ],
        };
        break;
      }
      case "unit-price": {
        const r = compareUnitPrices(n("a"), n("b"), n("c"), n("d"));
        computed = {
          headline: `${r.winner} (${r.savingsPercent}% lower per unit)`,
          cards: [
            { label: "Option A / unit", value: `$${r.unitPriceA}` },
            { label: "Option B / unit", value: `$${r.unitPriceB}` },
          ],
        };
        break;
      }
      case "vat-calculator": {
        const r = calculateVatTax(n("a"), n("b"), modeToggle === "remove" ? "remove" : "add");
        computed = {
          headline: `Gross: $${r.gross} (Tax $${r.tax})`,
          cards: [
            { label: "Net", value: `$${r.net}` },
            { label: "Tax", value: `$${r.tax}` },
            { label: "Gross", value: `$${r.gross}` },
          ],
        };
        break;
      }
      case "electricity-cost-calculator": {
        const r = calculateElectricityUsageCost(n("a"), n("b"), n("c"));
        computed = {
          headline: `$${r.monthlyCost}/month (${r.kwhPerDay} kWh/day)`,
          cards: [
            { label: "Daily", value: `$${r.dailyCost}` },
            { label: "Monthly", value: `$${r.monthlyCost}` },
            { label: "Yearly", value: `$${r.yearlyCost}` },
          ],
        };
        break;
      }
      case "fuel-cost-calculator": {
        const r = calculateFuelTripCost(n("a"), n("b"), n("c"));
        computed = {
          headline: `Trip fuel cost: $${r.tripCost}`,
          cards: [
            { label: "Fuel needed", value: `${r.fuelUnits} L` },
            { label: "Trip cost", value: `$${r.tripCost}` },
          ],
        };
        break;
      }
      case "age-calculator": {
        const r = calculateAgeDetails(s("t1"), s("t2"));
        computed = {
          headline: `${r.years} years, ${r.months} months, ${r.days} days`,
          cards: [
            { label: "Total days", value: `${r.totalDays}` },
            { label: "Next birthday", value: `in ${r.daysToNextBirthday} days` },
            { label: "Born on", value: r.bornDayOfWeek },
          ],
        };
        break;
      }
      case "date-difference": {
        const r = calculateDateDiff(s("t1"), s("t2"));
        computed = {
          headline: `${Math.abs(r.totalDays)} days (${r.weeks} weeks)`,
          cards: [
            { label: "Days", value: `${r.totalDays}` },
            { label: "Weeks", value: `${r.weeks}` },
            { label: "Approx months", value: `${r.approxMonths}` },
          ],
        };
        break;
      }
      case "add-days": {
        const u = (
          ["days", "weeks", "months", "years"].includes(modeToggle) ? modeToggle : "days"
        ) as "days" | "weeks" | "months" | "years";
        const r = addCalendarSpan(s("t1"), n("a"), u);
        computed = {
          headline: `${r.resultDate} (${r.dayOfWeek})`,
          cards: [
            { label: "New date", value: r.resultDate },
            { label: "Day of week", value: r.dayOfWeek },
          ],
        };
        break;
      }
      case "working-days": {
        const r = countWorkingDaysBetween(s("t1"), s("t2"), s("t3"));
        computed = {
          headline: `${r.workingDays} working days`,
          cards: [
            { label: "Working days", value: `${r.workingDays}` },
            { label: "Weekend days", value: `${r.weekendDays}` },
            { label: "Total days", value: `${r.totalDays}` },
          ],
        };
        break;
      }
      case "week-number": {
        const r = getIsoWeekInfo(s("t1"));
        computed = {
          headline: `ISO Week ${r.isoWeek} (${r.isoYear})`,
          cards: [
            { label: "ISO week", value: `W${r.isoWeek}` },
            { label: "Day of year", value: `${r.dayOfYear}` },
            { label: "Day", value: r.dayOfWeek },
          ],
        };
        break;
      }
      case "duration-calculator": {
        const r = calculateDurationMath(s("t1"), modeToggle === "sub" ? "sub" : "add", s("t2"));
        computed = {
          headline: `Duration: ${r.formatted}`,
          cards: [
            { label: "HH:MM:SS", value: r.formatted },
            { label: "Decimal hours", value: `${r.decimalHours}` },
            { label: "Total seconds", value: `${r.totalSeconds}` },
          ],
        };
        break;
      }
      case "time-calculator": {
        const r = calculateClockTimeShift(s("t1"), n("a"), n("b"));
        computed = {
          headline: `${r.resultTime} (${r.dayShiftLabel})`,
          cards: [
            { label: "Clock time", value: r.resultTime },
            { label: "Day offset", value: r.dayShiftLabel },
          ],
        };
        break;
      }
      case "iso-8601-formatter": {
        const r = formatIsoFormats(s("t1"));
        computed = {
          headline: r.utcIso,
          cards: [
            { label: "Date", value: r.dateOnly },
            { label: "Unix seconds", value: `${r.unixSeconds}` },
          ],
        };
        break;
      }
      case "relative-time": {
        const rel = describeRelativeTime(s("t1"), s("t2"));
        computed = { headline: rel, cards: [{ label: "Relative phrase", value: rel }] };
        break;
      }
      case "timezone-converter": {
        const r = convertBetweenTimezones(s("t1"), fromZone, toZone);
        computed = {
          headline: `${toZone}: ${r.targetFormatted}`,
          cards: [
            { label: "Converted time", value: r.targetFormatted },
            { label: "UTC ISO", value: r.utcIso },
          ],
        };
        break;
      }
      case "bmi-calculator": {
        const r = calculateBmi(n("a"), n("b"));
        computed = {
          headline: `BMI: ${r.bmi} (${r.category})`,
          cards: [
            { label: "BMI", value: `${r.bmi}` },
            { label: "Category", value: r.category },
            { label: "Typical range (kg)", value: `${r.healthyMinKg}–${r.healthyMaxKg}` },
          ],
        };
        break;
      }
      case "calorie-calculator": {
        const r = calculateTdee(
          modeToggle === "male" ? "male" : "female",
          n("a"),
          n("b"),
          n("c"),
          n("d")
        );
        computed = {
          headline: `Daily maintenance: ${r.maintenance} kcal`,
          cards: [
            { label: "BMR", value: `${r.bmr} kcal` },
            { label: "Maintain", value: `${r.maintenance} kcal` },
            { label: "Mild cut", value: `${r.mildDeficit} kcal` },
          ],
        };
        break;
      }
      case "pace-calculator": {
        const r = calculatePace(n("a"), n("b"));
        computed = {
          headline: `${r.pacePerKm} (${r.pacePerMile})`,
          cards: [
            { label: "Per km", value: r.pacePerKm },
            { label: "Per mile", value: r.pacePerMile },
            { label: "Marathon est.", value: r.marathonEstimate },
          ],
        };
        break;
      }
      case "average-calculator": {
        const r = calculateAverageStats(s("ta"));
        computed = {
          headline: `Mean: ${r.mean} • Median: ${r.median}`,
          cards: [
            { label: "Mean", value: `${r.mean}` },
            { label: "Median", value: `${r.median}` },
            { label: "Sum (${r.count})", value: `${r.sum}` },
          ],
        };
        break;
      }
      case "weighted-average": {
        const r = calculateWeightedAverage(s("ta"));
        computed = {
          headline: `Weighted average: ${r.weightedAverage}`,
          cards: [
            { label: "Weighted avg", value: `${r.weightedAverage}` },
            { label: "Total weight", value: `${r.totalWeight}` },
          ],
        };
        break;
      }
      case "percentage-change": {
        const r = calculatePercentageChangeValue(n("a"), n("b"));
        computed = {
          headline: r.summary,
          cards: [{ label: "Change %", value: `${Number(r.result.toFixed(2))}%` }],
        };
        break;
      }
      case "proportion-calculator": {
        const dVal = solveProportionValue(n("a"), n("b"), n("c"));
        computed = {
          headline: `Missing value D = ${dVal}`,
          cards: [{ label: "Result D", value: `${dVal}` }],
        };
        break;
      }
      case "ratio-calculator":
      case "aspect-ratio": {
        const r = simplifyRatio(n("a"), n("b"), n("c"));
        computed = {
          headline: `Ratio: ${r.simplified}${r.scaledHeight ? ` → Height ${r.scaledHeight}` : ""}`,
          cards: [
            { label: "Simplified", value: r.simplified },
            { label: "Decimal", value: `${r.decimal}` },
            ...(r.scaledHeight ? [{ label: "Scaled height", value: `${r.scaledHeight}` }] : []),
          ],
        };
        break;
      }
      case "resolution-calculator": {
        const r = calculateResolutionSpecs(n("a"), n("b"));
        computed = {
          headline: `${r.aspectRatio} • ${r.megapixels} MP (${r.tier})`,
          cards: [
            { label: "Total pixels", value: r.totalPixels.toLocaleString() },
            { label: "Megapixels", value: `${r.megapixels} MP` },
            { label: "Aspect", value: r.aspectRatio },
          ],
        };
        break;
      }
      case "exponent-calculator": {
        const r = calculateExponentAndRoot(n("a"), n("b"));
        computed = {
          headline: `${n("a")}^${n("b")} = ${Number(r.power.toPrecision(8))}`,
          cards: [
            { label: "Power", value: String(Number(r.power.toPrecision(8))) },
            {
              label: "Square root",
              value: Number.isNaN(r.sqrt) ? "n/a" : String(Number(r.sqrt.toFixed(4))),
            },
          ],
        };
        break;
      }
      case "factorial-calculator": {
        const r = calculateExactFactorial(n("a"));
        computed = {
          headline: `${n("a")}! = ${r.exact.slice(0, 32)}${r.exact.length > 32 ? "…" : ""}`,
          cards: [{ label: "Digits", value: `${r.digitCount}` }],
        };
        break;
      }
      case "fraction-calculator": {
        const op = (["+", "-", "*", "/"].includes(modeToggle) ? modeToggle : "+") as
          "+" | "-" | "*" | "/";
        const r = calculateFractionOp(n("a"), n("b"), op, n("c"), n("d"));
        computed = {
          headline: `${r.formatted} (${r.decimal})`,
          cards: [
            { label: "Simplified", value: r.formatted },
            { label: "Decimal", value: `${r.decimal}` },
          ],
        };
        break;
      }
      case "gcd-lcm": {
        const r = calculateGcdLcmList(s("t1"));
        computed = {
          headline: `GCD: ${r.gcd} • LCM: ${r.lcm}`,
          cards: [
            { label: "GCD", value: `${r.gcd}` },
            { label: "LCM", value: `${r.lcm}` },
          ],
        };
        break;
      }
      case "logarithm-calculator": {
        const r = calculateLogarithms(n("a"), n("b"));
        computed = {
          headline: `log_${n("b")}(${n("a")}) = ${r.customLog}`,
          cards: [
            { label: "Custom base", value: `${r.customLog}` },
            { label: "ln (base e)", value: `${r.naturalLog}` },
            { label: "log₁₀", value: `${r.log10}` },
          ],
        };
        break;
      }
      case "modulo-calculator": {
        const r = calculateModuloValue(n("a"), n("b"));
        computed = {
          headline: `${n("a")} mod ${n("b")} = ${r.euclideanMod}`,
          cards: [
            { label: "Remainder", value: `${r.remainder}` },
            { label: "Euclidean mod", value: `${r.euclideanMod}` },
            { label: "Quotient", value: `${r.quotient}` },
          ],
        };
        break;
      }
      case "prime-checker": {
        const r = analyzePrime(n("a"));
        computed = {
          headline: r.isPrime ? `${n("a")} is prime` : `${n("a")} is composite`,
          cards: [
            { label: "Prime factors", value: r.factors.join(" × ") || "n/a" },
            { label: "Next prime", value: `${r.nextPrime}` },
          ],
        };
        break;
      }
      case "quadratic-solver": {
        const r = solveQuadratic(n("a"), n("b"), n("c"));
        computed = {
          headline: r.rootsText,
          cards: [
            { label: "Discriminant", value: `${r.discriminant}` },
            { label: "Vertex", value: r.vertex },
          ],
        };
        break;
      }
      case "roman-numerals": {
        const res = convertRomanNumerals(s("t1"));
        computed = { headline: `Converted: ${res}`, cards: [{ label: "Result", value: res }] };
        break;
      }
      case "number-to-words": {
        const res = integerToWords(n("a"));
        computed = { headline: res, cards: [{ label: "In words", value: res }] };
        break;
      }
      case "amount-in-words": {
        const cur = (
          ["dollars", "euros", "pounds", "rupees"].includes(modeToggle) ? modeToggle : "dollars"
        ) as "dollars" | "euros" | "pounds" | "rupees";
        const res = formatChequeAmountInWords(n("a"), cur);
        computed = { headline: res, cards: [{ label: "Written amount", value: res }] };
        break;
      }
    }
  } catch (err) {
    computed = { error: err instanceof Error ? err.message : "Enter valid inputs." };
  }

  const errText = "error" in computed ? computed.error : null;

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={errText}>
      <div className="space-y-6">
        <StepLabel step={1} label="YOUR INPUTS" />

        {toolId === "salary-calculator" && (
          <SegmentedChoice
            ariaLabel="Input period"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "hourly", label: "Hourly" },
              { value: "monthly", label: "Monthly" },
              { value: "annual", label: "Annual" },
            ]}
          />
        )}
        {toolId === "vat-calculator" && (
          <SegmentedChoice
            ariaLabel="Tax mode"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "add", label: "Add tax" },
              { value: "remove", label: "Extract tax" },
            ]}
          />
        )}
        {toolId === "add-days" && (
          <SegmentedChoice
            ariaLabel="Calendar unit"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "days", label: "Days" },
              { value: "weeks", label: "Weeks" },
              { value: "months", label: "Months" },
              { value: "years", label: "Years" },
            ]}
          />
        )}
        {toolId === "duration-calculator" && (
          <SegmentedChoice
            ariaLabel="Operation"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "add", label: "Add (+)" },
              { value: "sub", label: "Subtract (-)" },
            ]}
          />
        )}
        {toolId === "calorie-calculator" && (
          <SegmentedChoice
            ariaLabel="Profile"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "female", label: "Female formula" },
              { value: "male", label: "Male formula" },
            ]}
          />
        )}
        {toolId === "fraction-calculator" && (
          <SegmentedChoice
            ariaLabel="Fraction operator"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "+", label: "Add (+)" },
              { value: "-", label: "Sub (-)" },
              { value: "*", label: "Multiply (×)" },
              { value: "/", label: "Divide (÷)" },
            ]}
          />
        )}
        {toolId === "amount-in-words" && (
          <SegmentedChoice
            ariaLabel="Currency label"
            value={modeToggle}
            onChange={setModeToggle}
            options={[
              { value: "dollars", label: "Dollars" },
              { value: "euros", label: "Euros" },
              { value: "pounds", label: "Pounds" },
              { value: "rupees", label: "Rupees" },
            ]}
          />
        )}
        {toolId === "timezone-converter" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[var(--muted)]">
              <span>From zone</span>
              <select
                value={fromZone}
                onChange={(e) => setFromZone(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {WORLD_TIME_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>To zone</span>
              <select
                value={toZone}
                onChange={(e) => setToZone(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {WORLD_TIME_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {specs.map((f) =>
            f.kind === "textarea" ? (
              <div key={f.id} className="sm:col-span-2">
                <label
                  htmlFor={`${uid}-${f.id}`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  {f.label}
                </label>
                <textarea
                  id={`${uid}-${f.id}`}
                  rows={4}
                  value={String(vals[f.id] ?? "")}
                  onChange={(e) => setVals((prev) => ({ ...prev, [f.id]: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 font-mono text-sm text-[var(--text)]"
                />
              </div>
            ) : (
              <div key={f.id}>
                <label
                  htmlFor={`${uid}-${f.id}`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  {f.label}
                </label>
                <input
                  id={`${uid}-${f.id}`}
                  type={f.kind === "number" ? "number" : f.kind === "date" ? "date" : "text"}
                  step={f.step ?? "any"}
                  value={vals[f.id] ?? ""}
                  onChange={(e) =>
                    setVals((prev) => ({
                      ...prev,
                      [f.id]: f.kind === "number" ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            )
          )}
        </div>

        {!("error" in computed) && computed.headline && (
          <div className="space-y-4">
            {computed.cards.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {computed.cards.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                  >
                    <div className="text-xs text-[var(--muted)]">{c.label}</div>
                    <div className="mt-1 text-base font-bold text-[var(--text)] break-words">
                      {c.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ResultBar
              headline={computed.headline}
              actionLabel="Save result"
              onAction={() =>
                saveOutputFile(`${title}\n${computed.headline}\n`, `${toolId}.txt`, "text/plain")
              }
            />
          </div>
        )}
        <p className="text-center text-xs text-[var(--muted)]">
          Calculated locally on your computer.
        </p>
      </div>
    </ToolLayout>
  );
}
