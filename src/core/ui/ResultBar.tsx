interface ResultBarProps {
  headline: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function ResultBar({
  headline,
  detail,
  actionLabel = "Save",
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: ResultBarProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)] px-4 py-3.5"
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-[var(--text)]">{headline}</div>
        {detail && <div className="mt-0.5 text-sm text-[var(--success-text)]">{detail}</div>}
      </div>
      <div className="flex items-center gap-2">
        {secondaryActionLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--success-border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {secondaryActionLabel}
          </button>
        )}
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--btn-dark-bg)] px-5 py-2 text-sm font-semibold text-[var(--btn-dark-text)] transition-colors hover:bg-[var(--btn-dark-hover)]"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
