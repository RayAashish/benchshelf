import { useEffect, useState } from "react";
import { isTauri } from "../runtime/env";
import {
  getRevealInFileManagerLabel,
  revealSavedFileInFinder,
  subscribeLastSavedPath,
} from "../runtime/fileTypes";

interface ResultBarProps {
  headline: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void | Promise<unknown>;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  savedPath?: string | null;
}

export function ResultBar({
  headline,
  detail,
  actionLabel = "Save",
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  savedPath: explicitSavedPath,
}: ResultBarProps) {
  const [trackedSavedPath, setTrackedSavedPath] = useState<string | null>(
    explicitSavedPath ?? null
  );

  useEffect(() => {
    if (explicitSavedPath !== undefined) {
      setTrackedSavedPath(explicitSavedPath);
    }
  }, [explicitSavedPath]);

  useEffect(() => {
    return subscribeLastSavedPath((nextPath) => {
      if (nextPath) setTrackedSavedPath(nextPath);
    });
  }, []);

  const showFinder = Boolean(trackedSavedPath && isTauri());

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)] px-4 py-3.5"
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-[var(--text)]">{headline}</div>
        {detail && <div className="mt-0.5 text-sm text-[var(--success-text)]">{detail}</div>}
        {trackedSavedPath && (
          <div className="mt-0.5 truncate text-xs text-[var(--success-text)]">
            Saved to {trackedSavedPath}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showFinder && trackedSavedPath && (
          <button
            type="button"
            onClick={() => void revealSavedFileInFinder(trackedSavedPath)}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--success-border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {getRevealInFileManagerLabel()}
          </button>
        )}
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
            onClick={() => void onAction()}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--btn-dark-bg)] px-5 py-2 text-sm font-semibold text-[var(--btn-dark-text)] transition-colors hover:bg-[var(--btn-dark-hover)]"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
