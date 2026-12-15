import { useState } from "react";
import { BrandLogo, PrimaryButton } from "../core/ui";
import { useAppState } from "../core/state/appState";

export function WelcomeModal() {
  const { showWelcomeModal, completeWelcome } = useAppState();
  const [step, setStep] = useState(0);

  if (!showWelcomeModal) return null;

  const handleFinish = () => {
    setStep(0);
    completeWelcome();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Benchshelf"
      data-testid="welcome-modal"
    >
      <div className="w-full max-w-[540px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
            <span>Step {step + 1} of 3</span>
          </div>
          <button
            type="button"
            onClick={handleFinish}
            className="min-h-[36px] cursor-pointer rounded-xl px-3 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            Skip
          </button>
        </div>

        {step === 0 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-tint)]">
              <BrandLogo className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Meet Benchshelf
            </h2>
            <p className="text-base text-[var(--muted)]">
              Handy everyday tools for your files, photos, PDFs, and text — sitting calmly on your
              own computer.
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Everything stays on this computer
            </h2>
            <p className="text-sm text-[var(--muted)]">
              There are no uploads, no accounts, and no tracking. You can turn off Wi-Fi and every
              tool keeps working.
            </p>
            <div
              aria-label="Local processing diagram"
              className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)] p-4 text-center text-sm font-medium text-[var(--success-text)] sm:flex-row sm:justify-between"
            >
              <span className="rounded-xl bg-[var(--surface)] px-3 py-1.5 text-[var(--text)]">
                Your file
              </span>
              <span aria-hidden="true">→</span>
              <span className="rounded-xl bg-[var(--surface)] px-3 py-1.5 font-semibold text-[var(--text)]">
                This computer
              </span>
              <span aria-hidden="true">→</span>
              <span className="rounded-xl bg-[var(--surface)] px-3 py-1.5 text-[var(--text)]">
                Your result
              </span>
            </div>
            <p className="text-center text-xs font-medium text-[var(--muted)]">
              Your file → this computer → your result. Nothing in between.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Three simple steps
            </h2>
            <ol className="space-y-2.5 text-sm text-[var(--text)]">
              <li className="rounded-xl bg-[var(--surface-subtle)] px-4 py-2.5">
                <strong>1.</strong> Drop a file on the window or pick a tool category.
              </li>
              <li className="rounded-xl bg-[var(--surface-subtle)] px-4 py-2.5">
                <strong>2.</strong> Pick the simple preset or dimensions you need.
              </li>
              <li className="rounded-xl bg-[var(--surface-subtle)] px-4 py-2.5">
                <strong>3.</strong> Save the new file without overwriting your original.
              </li>
            </ol>
            <div className="rounded-xl border border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)]">
              <strong className="text-[var(--text)]">Quick tips:</strong> Pin up to 20 favourite
              tools to the top of your home screen, and press{" "}
              <kbd className="rounded border border-[var(--border)] px-1 py-0.5 font-mono">⌘K</kbd>{" "}
              anytime to search with everyday words.
            </div>
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="min-h-[48px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 2 ? (
            <div className="w-40">
              <PrimaryButton onClick={() => setStep((s) => s + 1)}>Next</PrimaryButton>
            </div>
          ) : (
            <div className="w-48">
              <PrimaryButton onClick={handleFinish}>Start using Benchshelf</PrimaryButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
