import { CATEGORY_META } from "../core/constants";
import { searchTools } from "../core/registry";
import type { AppRoute } from "./router";

interface SearchResultsViewProps {
  query: string;
  includePlanned: boolean;
  onClear: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function SearchResultsView({
  query,
  includePlanned,
  onClear,
  onNavigate,
}: SearchResultsViewProps) {
  const results = searchTools(query, { includePlanned });

  return (
    <main className="mx-auto max-w-[780px] px-5 pt-8 pb-14">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">Search results</h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            {results.length} {results.length === 1 ? "tool" : "tools"} for &ldquo;{query.trim()}
            &rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
        >
          Clear search
        </button>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          No tools matched &ldquo;{query.trim()}&rdquo;. Try words like &ldquo;PDF&rdquo;,
          &ldquo;compress&rdquo;, &ldquo;JSON&rdquo;, or &ldquo;password&rdquo;.
        </div>
      ) : (
        <ul className="space-y-2.5" data-testid="search-results-list">
          {results.map((tool) => (
            <li key={tool.id}>
              <button
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-[var(--text)]">{tool.name}</span>
                    <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                      {CATEGORY_META[tool.category].title}
                    </span>
                    {tool.status === "planned" && (
                      <span className="rounded-md bg-[var(--accent-tint)] px-2 py-0.5 text-xs font-medium text-[var(--accent-tint-text)]">
                        Planned
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">{tool.description}</p>
                </div>
                <span className="shrink-0 text-sm font-medium text-[var(--accent-tint-text)]">
                  Open
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
