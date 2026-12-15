import { useEffect, useId, useMemo, useState } from "react";
import {
  type BusinessDocKind,
  type BusinessLineItem,
  calculateBreakEven,
  calculateCommission,
  calculateConversionRate,
  calculateCpc,
  calculateCpm,
  calculateCtr,
  calculateDiscountPrice,
  calculateMarginFromCostAndPrice,
  calculateNetProfitMargin,
  calculatePriceFromMarkup,
  calculateRevenueProjection,
  calculateRoas,
  computeBusinessDocTotals,
  formatBusinessDocText,
  formatMoney,
  renderBusinessDocumentPdf,
} from "../engines/businessEngine";
import { formatBytes, saveOutputFile } from "../runtime/fileTypes";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export type BusinessToolKind =
  | BusinessDocKind
  | "break-even-calculator"
  | "commission-calculator"
  | "conversion-rate"
  | "cpc-calculator"
  | "cpm-calculator"
  | "ctr-calculator"
  | "discount"
  | "margin"
  | "markup-calculator"
  | "profit-margin"
  | "revenue-calculator"
  | "roas-calculator";

const DOC_KINDS = new Set<string>([
  "bill-generator",
  "credit-note",
  "expense-report",
  "invoice-hours",
  "packing-slip",
  "proforma-invoice",
  "purchase-order",
  "quote",
  "receipt-generator",
]);

interface CalcFieldConfig {
  id: string;
  label: string;
  defaultVal: number;
  step?: string;
}

const CALC_CONFIGS: Record<string, { fields: CalcFieldConfig[]; buttonLabel: string }> = {
  "break-even-calculator": {
    buttonLabel: "Calculate break-even",
    fields: [
      { id: "a", label: "Fixed monthly costs ($)", defaultVal: 2400 },
      { id: "b", label: "Selling price per unit ($)", defaultVal: 45 },
      { id: "c", label: "Variable cost per unit ($)", defaultVal: 15 },
    ],
  },
  "commission-calculator": {
    buttonLabel: "Calculate commission",
    fields: [
      { id: "a", label: "Total sales ($)", defaultVal: 18500 },
      { id: "b", label: "Commission rate (%)", defaultVal: 8, step: "0.1" },
      { id: "c", label: "Base pay ($)", defaultVal: 2000 },
    ],
  },
  "conversion-rate": {
    buttonLabel: "Calculate conversion rate",
    fields: [
      { id: "a", label: "Conversions (orders or sign-ups)", defaultVal: 145 },
      { id: "b", label: "Total visitors", defaultVal: 4200 },
    ],
  },
  "cpc-calculator": {
    buttonLabel: "Calculate CPC",
    fields: [
      { id: "a", label: "Total ad spend ($)", defaultVal: 640 },
      { id: "b", label: "Total clicks", defaultVal: 800 },
    ],
  },
  "cpm-calculator": {
    buttonLabel: "Calculate CPM",
    fields: [
      { id: "a", label: "Total ad spend ($)", defaultVal: 500 },
      { id: "b", label: "Total impressions", defaultVal: 125000 },
    ],
  },
  "ctr-calculator": {
    buttonLabel: "Calculate CTR",
    fields: [
      { id: "a", label: "Total clicks", defaultVal: 420 },
      { id: "b", label: "Total impressions", defaultVal: 15000 },
    ],
  },
  discount: {
    buttonLabel: "Calculate discount price",
    fields: [
      { id: "a", label: "Original price ($)", defaultVal: 120 },
      { id: "b", label: "Discount (%)", defaultVal: 25 },
      { id: "c", label: "Extra discount (%)", defaultVal: 0 },
      { id: "d", label: "Sales tax (%)", defaultVal: 0, step: "0.1" },
    ],
  },
  margin: {
    buttonLabel: "Calculate gross margin",
    fields: [
      { id: "a", label: "Item cost ($)", defaultVal: 36 },
      { id: "b", label: "Selling price ($)", defaultVal: 60 },
    ],
  },
  "markup-calculator": {
    buttonLabel: "Calculate selling price",
    fields: [
      { id: "a", label: "Item cost ($)", defaultVal: 40 },
      { id: "b", label: "Markup (%)", defaultVal: 50 },
    ],
  },
  "profit-margin": {
    buttonLabel: "Calculate profit margin",
    fields: [
      { id: "a", label: "Total revenue ($)", defaultVal: 12000 },
      { id: "b", label: "Direct product costs / COGS ($)", defaultVal: 4800 },
      { id: "c", label: "Operating expenses ($)", defaultVal: 3000 },
    ],
  },
  "revenue-calculator": {
    buttonLabel: "Calculate revenue",
    fields: [
      { id: "a", label: "Units sold per month", defaultVal: 320 },
      { id: "b", label: "Average price per unit ($)", defaultVal: 29 },
      { id: "c", label: "Refund rate (%)", defaultVal: 2, step: "0.5" },
    ],
  },
  "roas-calculator": {
    buttonLabel: "Calculate ROAS",
    fields: [
      { id: "a", label: "Revenue from ads ($)", defaultVal: 9600 },
      { id: "b", label: "Total ad spend ($)", defaultVal: 2400 },
    ],
  },
};

const DEFAULT_ITEMS: Record<string, BusinessLineItem[]> = {
  "invoice-hours": [
    { description: "Design consultation", qtyOrHours: 6.5, unitPriceOrRate: 95 },
    { description: "Prototype revisions", qtyOrHours: 3, unitPriceOrRate: 95 },
  ],
  "expense-report": [
    { description: "Train ticket (client visit)", qtyOrHours: 1, unitPriceOrRate: 68.5 },
    { description: "Team lunch", qtyOrHours: 1, unitPriceOrRate: 44 },
  ],
  "packing-slip": [
    { description: "Cotton Tote Bag", qtyOrHours: 4, unitPriceOrRate: 0, categoryOrSku: "SKU-104" },
    { description: "Ceramic Mug", qtyOrHours: 2, unitPriceOrRate: 0, categoryOrSku: "SKU-209" },
  ],
};

export function BusinessToolView({
  toolId,
  title,
  description,
}: {
  toolId: BusinessToolKind;
  title: string;
  description: string;
}) {
  const uid = useId();
  const isDoc = DOC_KINDS.has(toolId);

  // Document state
  const [docNumber, setDocNumber] = useState("1001");
  const [issueDate, setIssueDate] = useState("2026-03-15");
  const [dueDate, setDueDate] = useState("2026-03-30");
  const [fromName, setFromName] = useState("Northwind Workshop");
  const [toName, setToName] = useState("Riverstone Goods");
  const [currency, setCurrency] = useState("$");
  const [discountPct, setDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(8);
  const [notes, setNotes] = useState("Thank you for your business.");
  const [items, setItems] = useState<BusinessLineItem[]>(
    DEFAULT_ITEMS[toolId] ?? [
      { description: "Consulting & delivery", qtyOrHours: 2, unitPriceOrRate: 150 },
    ]
  );
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [copied, setCopied] = useState(false);

  // Calculator state
  const calcSpec = CALC_CONFIGS[toolId];
  const [vals, setVals] = useState<Record<string, number>>(() =>
    Object.fromEntries((calcSpec?.fields ?? []).map((f) => [f.id, f.defaultVal]))
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setPdfBytes(null);
    setCopied(false);
    if (isDoc) {
      setItems(
        DEFAULT_ITEMS[toolId] ?? [
          { description: "Consulting & delivery", qtyOrHours: 2, unitPriceOrRate: 150 },
        ]
      );
    } else if (CALC_CONFIGS[toolId]) {
      setVals(Object.fromEntries(CALC_CONFIGS[toolId].fields.map((f) => [f.id, f.defaultVal])));
    }
  }, [toolId, isDoc]);

  const calcResult = useMemo(() => {
    if (isDoc) return null;
    try {
      const a = vals.a ?? 0;
      const b = vals.b ?? 0;
      const c = vals.c ?? 0;
      const d = vals.d ?? 0;
      switch (toolId) {
        case "break-even-calculator": {
          const r = calculateBreakEven(a, b, c);
          return {
            headline: `Break-even at ${r.breakEvenUnits} units (${formatMoney(r.breakEvenRevenue)})`,
            cards: [
              { label: "Break-even units", value: `${r.breakEvenUnits}` },
              { label: "Break-even revenue", value: formatMoney(r.breakEvenRevenue) },
              {
                label: "Unit margin",
                value: `${formatMoney(r.contributionMargin)} (${r.marginRatioPercent}%)`,
              },
            ],
          };
        }
        case "commission-calculator": {
          const r = calculateCommission(a, b, c);
          return {
            headline: `Commission: ${formatMoney(r.commission)}`,
            cards: [
              { label: "Commission earned", value: formatMoney(r.commission) },
              { label: "Total pay", value: formatMoney(r.totalPay) },
            ],
          };
        }
        case "conversion-rate": {
          const r = calculateConversionRate(a, b);
          return {
            headline: `Conversion rate: ${r.ratePercent}%`,
            cards: [
              { label: "Conversion rate", value: `${r.ratePercent}%` },
              { label: "Visitors per conversion", value: `${r.visitorsPerConversion}` },
            ],
          };
        }
        case "cpc-calculator": {
          const r = calculateCpc(a, b);
          return {
            headline: `Cost per click: ${formatMoney(r.cpc)}`,
            cards: [
              { label: "CPC", value: `$${r.cpc}` },
              { label: "Clicks per $1", value: `${r.clicksPerUnit}` },
            ],
          };
        }
        case "cpm-calculator": {
          const r = calculateCpm(a, b);
          return {
            headline: `CPM: ${formatMoney(r.cpm)} per 1,000 views`,
            cards: [{ label: "Cost per 1,000 impressions", value: formatMoney(r.cpm) }],
          };
        }
        case "ctr-calculator": {
          const r = calculateCtr(a, b);
          return {
            headline: `Click-through rate: ${r.ctrPercent}%`,
            cards: [{ label: "CTR", value: `${r.ctrPercent}%` }],
          };
        }
        case "discount": {
          const r = calculateDiscountPrice(a, b, c, d);
          return {
            headline: `Sale price: ${formatMoney(r.discountedPrice)} (save ${formatMoney(r.totalSavings)})`,
            cards: [
              { label: "After discounts", value: formatMoney(r.discountedPrice) },
              { label: "You save", value: formatMoney(r.totalSavings) },
              { label: "With tax", value: formatMoney(r.finalWithTax) },
            ],
          };
        }
        case "margin": {
          const r = calculateMarginFromCostAndPrice(a, b);
          return {
            headline: `Gross margin: ${r.grossMarginPercent}% (${formatMoney(r.profit)} profit)`,
            cards: [
              { label: "Gross margin", value: `${r.grossMarginPercent}%` },
              { label: "Profit", value: formatMoney(r.profit) },
              { label: "Equivalent markup", value: `${r.markupPercent}%` },
            ],
          };
        }
        case "markup-calculator": {
          const r = calculatePriceFromMarkup(a, b);
          return {
            headline: `Selling price: ${formatMoney(r.sellingPrice)} (${r.grossMarginPercent}% margin)`,
            cards: [
              { label: "Selling price", value: formatMoney(r.sellingPrice) },
              { label: "Profit", value: formatMoney(r.profit) },
              { label: "Gross margin", value: `${r.grossMarginPercent}%` },
            ],
          };
        }
        case "profit-margin": {
          const r = calculateNetProfitMargin(a, b, c);
          return {
            headline: `Net margin: ${r.netMarginPercent}% (${formatMoney(r.netProfit)} net)`,
            cards: [
              { label: "Gross margin", value: `${r.grossMarginPercent}%` },
              { label: "Net margin", value: `${r.netMarginPercent}%` },
              { label: "Net profit", value: formatMoney(r.netProfit) },
            ],
          };
        }
        case "revenue-calculator": {
          const r = calculateRevenueProjection(a, b, c);
          return {
            headline: `Net monthly revenue: ${formatMoney(r.netRevenue)}`,
            cards: [
              { label: "Gross revenue", value: formatMoney(r.grossRevenue) },
              { label: "Net revenue", value: formatMoney(r.netRevenue) },
              { label: "Annual run rate", value: formatMoney(r.annualizedMonthlyRate) },
            ],
          };
        }
        case "roas-calculator": {
          const r = calculateRoas(a, b);
          return {
            headline: `ROAS: ${r.ratio}× (${r.percent}%)`,
            cards: [
              { label: "ROAS multiple", value: `${r.ratio}×` },
              { label: "Return %", value: `${r.percent}%` },
              { label: "Revenue minus ad spend", value: formatMoney(r.netAfterSpend) },
            ],
          };
        }
        default:
          return null;
      }
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Enter valid numbers." };
    }
  }, [isDoc, toolId, vals]);

  if (!isDoc) {
    const errMsg = calcResult && "error" in calcResult ? calcResult.error : null;
    const summary = calcResult && !("error" in calcResult) ? calcResult : null;
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={errMsg ?? error}>
        <div className="space-y-6">
          <StepLabel step={1} label="ENTER NUMBERS" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(calcSpec?.fields ?? []).map((f) => (
              <div key={f.id}>
                <label
                  htmlFor={`${uid}-${f.id}`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  {f.label}
                </label>
                <input
                  id={`${uid}-${f.id}`}
                  type="number"
                  step={f.step ?? "any"}
                  value={vals[f.id] ?? 0}
                  onChange={(e) => setVals((prev) => ({ ...prev, [f.id]: Number(e.target.value) }))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            ))}
          </div>

          {summary && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {summary.cards.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                  >
                    <div className="text-xs text-[var(--muted)]">{c.label}</div>
                    <div className="mt-1 text-xl font-bold text-[var(--text)]">{c.value}</div>
                  </div>
                ))}
              </div>
              <ResultBar
                headline={summary.headline}
                actionLabel="Save summary"
                onAction={() =>
                  saveOutputFile(
                    `${title}\n${summary.headline}\n${summary.cards.map((c) => `${c.label}: ${c.value}`).join("\n")}\n`,
                    `${toolId}.txt`,
                    "text/plain"
                  )
                }
              />
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            All calculations run offline on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  const docKind = toolId as BusinessDocKind;
  const payload = {
    kind: docKind,
    docNumber,
    issueDate,
    dueOrValidDate: dueDate,
    fromName,
    toName,
    currencySymbol: currency,
    items,
    discountPercent: discountPct,
    taxPercent: taxPct,
    notes,
  };
  const totals = computeBusinessDocTotals(items, discountPct, taxPct);
  const textPreview = formatBusinessDocText(payload);

  const handleBuildPdf = async () => {
    setError(null);
    try {
      setPdfBytes(await renderBusinessDocumentPdf(payload));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate PDF.");
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <StepLabel step={1} label="DOCUMENT DETAILS" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor={`${uid}-num`} className="block text-xs font-medium text-[var(--muted)]">
              Number
            </label>
            <input
              id={`${uid}-num`}
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor={`${uid}-date`}
              className="block text-xs font-medium text-[var(--muted)]"
            >
              Issue date
            </label>
            <input
              id={`${uid}-date`}
              type="text"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div>
            <label htmlFor={`${uid}-cur`} className="block text-xs font-medium text-[var(--muted)]">
              Currency label
            </label>
            <input
              id={`${uid}-cur`}
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value || "$")}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label
              htmlFor={`${uid}-from`}
              className="block text-xs font-medium text-[var(--muted)]"
            >
              From
            </label>
            <input
              id={`${uid}-from`}
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor={`${uid}-to`} className="block text-xs font-medium text-[var(--muted)]">
              To
            </label>
            <input
              id={`${uid}-to`}
              type="text"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div>
            <label htmlFor={`${uid}-due`} className="block text-xs font-medium text-[var(--muted)]">
              Due / Valid until
            </label>
            <input
              id={`${uid}-due`}
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
        </div>

        <div className="space-y-3">
          <StepLabel
            step={2}
            label="LINE ITEMS"
            rightSlot={
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { description: "Additional item", qtyOrHours: 1, unitPriceOrRate: 50 },
                  ])
                }
                className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                + Add line
              </button>
            }
          />
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                aria-label={`Line ${idx + 1} description`}
                type="text"
                value={item.description}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                  )
                }
                className="col-span-6 min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
              <input
                aria-label={`Line ${idx + 1} quantity`}
                type="number"
                step="any"
                value={item.qtyOrHours}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((it, i) =>
                      i === idx ? { ...it, qtyOrHours: Number(e.target.value) } : it
                    )
                  )
                }
                className="col-span-2 min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)]"
              />
              {toolId !== "packing-slip" && (
                <input
                  aria-label={`Line ${idx + 1} price`}
                  type="number"
                  step="any"
                  value={item.unitPriceOrRate}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, unitPriceOrRate: Number(e.target.value) } : it
                      )
                    )
                  }
                  className="col-span-3 min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)]"
                />
              )}
              <button
                type="button"
                onClick={() =>
                  items.length > 1 && setItems((prev) => prev.filter((_, i) => i !== idx))
                }
                disabled={items.length <= 1}
                aria-label={`Remove line ${idx + 1}`}
                className="col-span-1 min-h-[44px] rounded-xl border border-[var(--border)] text-xs text-[var(--muted)] disabled:opacity-40"
              >
                ×
              </button>
            </div>
          ))}
          {toolId !== "packing-slip" && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <label className="text-xs text-[var(--muted)]">
                <span>Discount (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>Tax (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
            </div>
          )}
          <div>
            <label
              htmlFor={`${uid}-notes`}
              className="block text-xs font-medium text-[var(--muted)]"
            >
              Notes
            </label>
            <input
              id={`${uid}-notes`}
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--muted)]">
              {toolId === "packing-slip"
                ? `TOTAL ITEMS: ${totals.totalQtyOrHours}`
                : `TOTAL: ${formatMoney(totals.total, currency)}`}
            </span>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard
                  .writeText(textPreview)
                  .then(() => setCopied(true))
                  .catch(() => {})
              }
              className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]"
            >
              {copied ? "Copied!" : "Copy text"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs text-[var(--text)]">
            {textPreview}
          </pre>
        </div>

        <div>
          <PrimaryButton onClick={() => void handleBuildPdf()}>Build printable PDF</PrimaryButton>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>

        {pdfBytes && (
          <ResultBar
            headline="Document PDF ready."
            detail={`${formatBytes(pdfBytes.byteLength)} • Letter size`}
            actionLabel="Save PDF"
            onAction={() =>
              saveOutputFile(pdfBytes, `${toolId}-${docNumber || "doc"}.pdf`, "application/pdf")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}
