import { ToolLayout } from "./ToolLayout";

export function PlannedToolPlaceholder({ name }: { name: string }) {
  return (
    <ToolLayout title={name} description="This tool is planned for a future release of Benchshelf.">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
        This tool is not implemented yet. It is visible because planned tools mode is enabled.
      </div>
    </ToolLayout>
  );
}
