import { useState } from "react";
import {
  calculateInvoiceTotals,
  generateInvoicePdf,
  type InvoiceLineItem,
} from "../../../core/engines/documentPdfEngine";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

function InvoiceGeneratorView() {
  const today = new Date().toISOString().slice(0, 10);
  const [businessName, setBusinessName] = useState("Studio North LLC");
  const [businessEmail, setBusinessEmail] = useState("billing@studionorth.local");
  const [clientName, setClientName] = useState("Acme Design Co.");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [currency, setCurrency] = useState("$");
  const [taxPercent, setTaxPercent] = useState("0");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { description: "Design consulting", quantity: 10, unitPrice: 120 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);

  const totals = calculateInvoiceTotals(items, Number(taxPercent) || 0);

  const updateItem = (idx: number, patch: Partial<InvoiceLineItem>) => {
    setPdfBytes(null);
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleBuildPdf = async () => {
    setLoading(true);
    setError(null);
    try {
      const out = await generateInvoicePdf({
        businessName,
        businessEmail,
        clientName,
        invoiceNumber,
        issueDate,
        dueDate,
        currency,
        taxPercent: Number(taxPercent) || 0,
        notes,
        items,
      });
      setPdfBytes(out);
    } catch (err) {
      setPdfBytes(null);
      setError(err instanceof Error ? err.message : "Could not generate invoice PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="PARTIES AND DATES" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inv-biz"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Your business name
              </label>
              <input
                id="inv-biz"
                type="text"
                value={businessName}
                onChange={(e) => {
                  setPdfBytes(null);
                  setBusinessName(e.target.value);
                }}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-client"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Bill to (client name)
              </label>
              <input
                id="inv-client"
                type="text"
                value={clientName}
                onChange={(e) => {
                  setPdfBytes(null);
                  setClientName(e.target.value);
                }}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-num"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Invoice #
              </label>
              <input
                id="inv-num"
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-email"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Your email (optional)
              </label>
              <input
                id="inv-email"
                type="text"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-issue"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Issue date
              </label>
              <input
                id="inv-issue"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-due"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Due date
              </label>
              <input
                id="inv-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        <div>
          <StepLabel step={2} label="LINE ITEMS" />
          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:grid-cols-12"
              >
                <input
                  aria-label={`Item ${idx + 1} description`}
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Service or item"
                  className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] sm:col-span-6"
                />
                <input
                  aria-label={`Item ${idx + 1} quantity`}
                  type="number"
                  min={0}
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                  className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] sm:col-span-2"
                />
                <input
                  aria-label={`Item ${idx + 1} unit price`}
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })}
                  className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] sm:col-span-3"
                />
                <button
                  type="button"
                  aria-label={`Remove item ${idx + 1}`}
                  disabled={items.length === 1}
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] px-2 text-xs text-[var(--muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-40 sm:col-span-1"
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }])
              }
              className="min-h-[44px] w-full cursor-pointer rounded-xl border border-dashed border-[var(--input-border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              + Add line item
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="inv-curr"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Currency symbol
              </label>
              <input
                id="inv-curr"
                type="text"
                maxLength={4}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-tax"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Tax (%)
              </label>
              <input
                id="inv-tax"
                type="number"
                min={0}
                step="0.1"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          <div className="mt-3">
            <label
              htmlFor="inv-notes"
              className="mb-1 block text-xs font-medium text-[var(--muted)]"
            >
              Notes
            </label>
            <input
              id="inv-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
          <span className="font-medium text-[var(--muted)]">Invoice total</span>
          <span className="text-lg font-bold text-[var(--text)]">
            {currency}
            {totals.total.toFixed(2)}
          </span>
        </div>

        <PrimaryButton onClick={() => void handleBuildPdf()} loading={loading}>
          Create Invoice PDF
        </PrimaryButton>

        {pdfBytes && (
          <ResultBar
            headline={`Done. Invoice #${invoiceNumber} PDF ready`}
            detail={`Total: ${currency}${totals.total.toFixed(2)}`}
            actionLabel="Save PDF"
            onAction={() =>
              void saveOutputFile(pdfBytes, `${invoiceNumber || "invoice"}.pdf`, "application/pdf")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "invoice-generator",
  name: "Invoice Generator",
  category: "business",
  description: "Create a clean, printable PDF invoice without signing in anywhere.",
  status: "ready",
  keywords: ["invoice", "bill", "pdf", "billing", "business", "receipt"],
  guide: {
    whatItDoes:
      "Builds a clean PDF invoice with your line items, tax, and totals right on your computer.",
    steps: [
      "Enter your business name, client details, invoice number, and due date.",
      "Add one or more line items with quantities and prices.",
      "Press Generate invoice PDF and save the finished file.",
    ],
    tips: [
      "Keep notes short so the invoice stays neatly on one page.",
      "Set tax percentage to 0 if tax is already included.",
    ],
    goodToKnow: "Benchshelf never saves your invoices on any server or tracks client names.",
  },

  component: InvoiceGeneratorView,
};

export default tool;
