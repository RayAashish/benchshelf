import type React from "react";

interface StepLabelProps {
  step: number;
  label: string;
  rightSlot?: React.ReactNode;
}

export function StepLabel({ step, label, rightSlot }: StepLabelProps) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <div className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
        {step}. {label}
      </div>
      {rightSlot}
    </div>
  );
}
