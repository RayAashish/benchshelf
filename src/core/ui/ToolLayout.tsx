import React, { createContext, useContext } from "react";
import { t } from "../i18n";
import { useAppState } from "../state/appState";
import type { Tool } from "../types";
import { ChevronDownIcon } from "./Icons";
import { PinButton } from "./PinButton";

const ActiveToolContext = createContext<Tool | null>(null);

export function ActiveToolProvider({
  tool,
  children,
}: {
  tool: Tool | null;
  children: React.ReactNode;
}) {
  return <ActiveToolContext.Provider value={tool}>{children}</ActiveToolContext.Provider>;
}

export function useActiveTool(): Tool | null {
  return useContext(ActiveToolContext);
}

interface ToolLayoutProps {
  title: string;
  description: string;
  error?: string | null;
  errorHint?: string;
  children: React.ReactNode;
  wide?: boolean;
  toolId?: string;
}

export function ToolLayout({
  title,
  description,
  error,
  errorHint,
  children,
  wide = false,
  toolId,
}: ToolLayoutProps) {
  const activeTool = useActiveTool();
  const { isGuideOpen, toggleGuideOpen, pinNotice, dismissPinNotice } = useAppState();

  const resolvedId = toolId ?? activeTool?.id;
  const guide = activeTool?.guide;
  const guideExpanded = resolvedId ? isGuideOpen(resolvedId) : true;

  return (
    <div className={`mx-auto w-full ${wide ? "max-w-[820px]" : "max-w-[640px]"} px-4 py-8`}>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">{title}</h1>
          <p className="mt-1.5 text-base text-[var(--muted)]">{description}</p>
        </div>
        {resolvedId && (
          <div className="shrink-0 pt-1">
            <PinButton toolId={resolvedId} toolName={title} showLabel />
          </div>
        )}
      </header>

      {pinNotice && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text)]"
        >
          <span>{pinNotice}</span>
          <button
            type="button"
            onClick={dismissPinNotice}
            className="min-h-[36px] cursor-pointer rounded-lg px-2.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[var(--error-border)] bg-[var(--error-surface)] px-4 py-3 text-sm text-[var(--error-text)]"
        >
          <div className="font-medium">{error}</div>
          <div className="mt-1 text-xs opacity-90">
            What you can try:{" "}
            {errorHint ?? "Check that the file matches this tool and has not been damaged."}
          </div>
        </div>
      )}

      <div>{children}</div>

      <p
        data-testid="tool-privacy-line"
        className="mt-4 text-center text-xs font-medium text-[var(--muted)]"
      >
        {t("toolScreenPrivacyLine")}
      </p>

      {guide && resolvedId && (
        <section
          aria-label={t("howToUseHeading")}
          className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]"
        >
          <button
            type="button"
            aria-expanded={guideExpanded}
            onClick={() => toggleGuideOpen(resolvedId)}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-[var(--text)]"
          >
            <span>{t("howToUseHeading")}</span>
            <ChevronDownIcon
              className={`h-4 w-4 text-[var(--muted)] transition-transform ${
                guideExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {guideExpanded && (
            <div className="space-y-4 border-t border-[var(--border)] px-4 py-4 text-sm">
              <div>
                <div className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                  What it does
                </div>
                <p className="mt-1 text-[var(--text)]">{guide.whatItDoes}</p>
              </div>

              <div>
                <div className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                  Steps
                </div>
                <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[var(--text)]">
                  {guide.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              {guide.tips.length > 0 && (
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                    Tips
                  </div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[var(--muted)]">
                    {guide.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--muted)]">
                <strong className="font-semibold text-[var(--text)]">Good to know:</strong>{" "}
                {guide.goodToKnow}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
