import type React from "react";
import { useAppState } from "../state/appState";
import { PinIcon } from "./Icons";

interface PinButtonProps {
  toolId: string;
  toolName?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function PinButton({ toolId, toolName, size = "md", showLabel = false }: PinButtonProps) {
  const { isPinned, togglePin } = useAppState();
  const pinned = isPinned(toolId);

  const label = pinned ? `Unpin ${toolName ?? toolId}` : `Pin ${toolName ?? toolId}`;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    togglePin(toolId);
  };

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pinned}
      title={pinned ? "Unpin tool" : "Pin tool (up to 20)"}
      onClick={handleClick}
      className={`inline-flex min-h-[44px] ${
        showLabel ? "px-3.5" : "min-w-[44px]"
      } cursor-pointer items-center justify-center gap-1.5 rounded-xl border transition-colors ${
        pinned
          ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-tint-text)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
      }`}
    >
      <PinIcon className={size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} filled={pinned} />
      {showLabel && <span className="text-xs font-medium">{pinned ? "Pinned" : "Pin"}</span>}
    </button>
  );
}
