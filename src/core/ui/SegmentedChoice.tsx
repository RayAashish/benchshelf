export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface SegmentedChoiceProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
}

export function SegmentedChoice<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
}: SegmentedChoiceProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-medium transition-colors ${
              selected
                ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
            }`}
          >
            <span>{option.label}</span>
            {option.hint && (
              <span className="mt-0.5 text-xs font-normal text-[var(--muted)]">{option.hint}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
