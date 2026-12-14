import type React from "react";
import { useState } from "react";
import { ChevronDownIcon } from "./Icons";

interface MoreOptionsProps {
  label?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function MoreOptions({
  label = "More options",
  defaultOpen = false,
  children,
}: MoreOptionsProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)] rounded-2xl"
      >
        <span>{label}</span>
        <ChevronDownIcon
          className={`h-4 w-4 text-[var(--muted)] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="border-t border-[var(--border)] px-4 py-4">{children}</div>}
    </div>
  );
}
