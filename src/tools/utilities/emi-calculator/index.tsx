import { useState } from "react";
import { calculateEmi } from "../../../core/engines/calculatorEngine";
import type { Tool } from "../../../core/types";
import { ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function EmiCalculatorView() {
  const [principal, setPrincipal] = useState("25000");
  const [rate, setRate] = useState("7.5");
  const [tenure, setTenure] = useState("60");
  const [tenureUnit, setTenureUnit] = useState<"months" | "years">("months");

  let result: ReturnType<typeof calculateEmi> | null = null;
  let error: string | null = null;

  const p = Number(principal);
  const r = Number(rate);
  const rawT = Number(tenure);
  const months = tenureUnit === "years" ? rawT * 12 : rawT;

  if (principal.trim() && rate.trim() && tenure.trim()) {
    try {
      result = calculateEmi(p, r, months);
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not calculate loan payments.";
    }
  }

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="LOAN DETAILS" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="emi-principal"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Loan amount
              </label>
              <input
                id="emi-principal"
                type="number"
                min={1}
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label
                htmlFor="emi-rate"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Annual interest (%)
              </label>
              <input
                id="emi-rate"
                type="number"
                step="0.1"
                min={0}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label
                htmlFor="emi-tenure"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Duration ({tenureUnit})
              </label>
              <input
                id="emi-tenure"
                type="number"
                min={1}
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        <div>
          <StepLabel step={2} label="DURATION UNIT" />
          <SegmentedChoice<"months" | "years">
            ariaLabel="Loan duration unit"
            value={tenureUnit}
            onChange={(next) => {
              if (next === tenureUnit) return;
              const num = Number(tenure) || 1;
              setTenure(
                next === "years" ? String(Math.max(1, Math.round(num / 12))) : String(num * 12)
              );
              setTenureUnit(next);
            }}
            options={[
              { value: "months", label: "Months" },
              { value: "years", label: "Years" },
            ]}
          />
        </div>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Monthly payment: ${result.monthlyEmi.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
              detail={`Over ${result.months} months`}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: "Principal", value: p },
                { label: "Total interest", value: result.totalInterest },
                { label: "Total payable", value: result.totalPayment },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"
                >
                  <div className="text-xs font-medium text-[var(--muted)]">{item.label}</div>
                  <div className="mt-1 text-lg font-bold text-[var(--text)]">
                    {item.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "emi-calculator",
  name: "EMI Calculator",
  category: "utilities",
  description: "Estimate monthly loan payments, total interest, and total repayment locally.",
  status: "ready",
  keywords: ["emi", "loan", "mortgage", "interest", "monthly", "payment", "calculator"],
  guide: {
    whatItDoes:
      "Calculates monthly loan payments (EMI), total interest paid, and total repayment locally.",
    steps: [
      "Enter loan principal, annual interest rate (%), and term in months or years.",
      "Inspect monthly EMI, total interest, and total repayment immediately.",
    ],
    tips: ["Try lowering the tenure or comparing rates side by side before choosing a loan."],
    goodToKnow: "Pure offline math — no financial details are stored or shared.",
  },

  component: EmiCalculatorView,
};

export default tool;
