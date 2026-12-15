import { CATEGORY_META } from "../core/constants";
import { t } from "../core/i18n";
import { getDefaultSuggestedTools, searchToolsWithMatches } from "../core/registry";
import { useAppState } from "../core/state/appState";
import { HighlightedText, PinButton } from "../core/ui";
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
  const { pinnedIds, recentIds } = useAppState();
  const matches = searchToolsWithMatches(query, {
    includePlanned,
    pinnedIds,
    recentIds,
    limit: 24,
  });
  const suggestions = getDefaultSuggestedTools(3);

  return (
    <main className="mx-auto max-w-[780px] px-5 pt-8 pb-14">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">Search results</h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            {matches.length} {matches.length === 1 ? "tool" : "tools"} for &ldquo;{query.trim()}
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

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          <p>{t("noSearchResultsTitle", { query: query.trim() })}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="min-h-[40px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--input-border)]"
              >
                {tool.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5" data-testid="search-results-list">
          {matches.map(({ tool, matchedRanges }) => (
            <li
              key={tool.id}
              className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)]"
            >
              <button
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="flex min-h-[56px] flex-1 cursor-pointer items-center justify-between gap-4 rounded-xl px-3.5 py-2 text-left transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-[var(--text)]">
                      <HighlightedText text={tool.name} ranges={matchedRanges} />
                    </span>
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
              <div className="shrink-0 pr-1.5">
                <PinButton toolId={tool.id} toolName={tool.name} size="sm" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
