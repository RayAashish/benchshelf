import { useState } from "react";
import {
  convertUnitValue,
  formatNumber,
  TEMPERATURE_UNITS,
  UNIT_DEFINITIONS,
  type UnitCategory,
} from "../../../core/engines/calculatorEngine";
import type { Tool } from "../../../core/types";
import { ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

const CATEGORY_OPTIONS: Array<{ value: UnitCategory; label: string }> = [
  { value: "length", label: "Length" },
  { value: "weight", label: "Weight" },
  { value: "temperature", label: "Temp" },
  { value: "data", label: "Data" },
];

function UnitsConverterView() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [amount, setAmount] = useState("10");
  const [fromId, setFromId] = useState("km");
  const [toId, setToId] = useState("mi");

  const units = category === "temperature" ? TEMPERATURE_UNITS : UNIT_DEFINITIONS[category];

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const nextUnits = nextCat === "temperature" ? TEMPERATURE_UNITS : UNIT_DEFINITIONS[nextCat];
    setFromId(nextUnits[0].id);
    setToId(nextUnits[1]?.id ?? nextUnits[0].id);
  };

  let converted: number | null = null;
  let error: string | null = null;
  if (amount.trim()) {
    const num = Number(amount);
    if (!Number.isFinite(num)) {
      error = "Please enter a valid number.";
    } else {
      try {
        converted = convertUnitValue(category, num, fromId, toId);
      } catch (err) {
        error = err instanceof Error ? err.message : "Could not convert that unit.";
      }
    }
  }

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="CATEGORY" />
          <SegmentedChoice<UnitCategory>
            ariaLabel="Measurement category"
            value={category}
            onChange={handleCategoryChange}
            options={CATEGORY_OPTIONS}
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {(["area", "volume", "speed"] as UnitCategory[]).map((extra) => (
              <button
                key={extra}
                type="button"
                onClick={() => handleCategoryChange(extra)}
                className={`min-h-[44px] cursor-pointer rounded-xl border px-3.5 text-xs font-medium capitalize transition-colors ${
                  category === extra
                    ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {extra}
              </button>
            ))}
          </div>
        </div>

        <div>
          <StepLabel step={2} label="VALUE AND UNITS" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="unit-value-input"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Amount
              </label>
              <input
                id="unit-value-input"
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label
                htmlFor="unit-from-select"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                From
              </label>
              <select
                id="unit-from-select"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="unit-to-select"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                To
              </label>
              <select
                id="unit-to-select"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {converted !== null && (
          <ResultBar
            headline={`${amount} ${fromId} = ${formatNumber(converted)} ${toId}`}
            detail="Calculated instantaneously offline"
            actionLabel="Swap units"
            onAction={() => {
              setFromId(toId);
              setToId(fromId);
            }}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "units",
  name: "Unit Converter",
  category: "utilities",
  description: "Convert length, weight, temperature, area, volume, speed, and data sizes.",
  status: "ready",
  keywords: ["unit", "convert", "length", "weight", "temperature", "miles", "km", "celsius"],
  guide: {
    whatItDoes:
      "Converts common length, weight, temperature, area, volume, speed, and data units offline.",
    steps: [
      "Pick a measurement group (Length, Weight, Temperature, etc.).",
      "Enter a value and select From / To units.",
      "Read and copy the converted value cleanly.",
    ],
    tips: [
      "Great for cooking conversions, paper dimensions (inches/mm), and storage sizes (MB/GB).",
    ],
    goodToKnow:
      "Fixed offline conversion constants only; currency conversion is excluded to keep the app 100% offline.",
  },

  component: UnitsConverterView,
};

export default tool;
