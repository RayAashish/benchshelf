import type React from "react";

interface ToolLayoutProps {
  title: string;
  description: string;
  error?: string | null;
  children: React.ReactNode;
  wide?: boolean;
}

export function ToolLayout({ title, description, error, children, wide = false }: ToolLayoutProps) {
  return (
    <div className={`mx-auto w-full ${wide ? "max-w-[820px]" : "max-w-[640px]"} px-4 py-8`}>
      <header className="mb-7">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">{title}</h1>
        <p className="mt-1.5 text-base text-[var(--muted)]">{description}</p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[var(--error-border)] bg-[var(--error-surface)] px-4 py-3 text-sm font-medium text-[var(--error-text)]"
        >
          {error}
        </div>
      )}

      <div>{children}</div>
    </div>
  );
}
