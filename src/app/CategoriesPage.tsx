import { ALL_CATEGORIES, CATEGORY_META } from "../core/constants";
import { getAllTools, getToolsByCategory } from "../core/registry";
import { CategoryIcon } from "../core/ui";
import type { AppRoute } from "./router";

interface CategoriesPageProps {
  includePlanned: boolean;
  onNavigate: (route: AppRoute) => void;
}

export function CategoriesPage({ includePlanned, onNavigate }: CategoriesPageProps) {
  const totalCount = getAllTools({ includePlanned }).length;
  const visibleCategories = ALL_CATEGORIES.map((cat) => ({
    meta: CATEGORY_META[cat],
    count: getToolsByCategory(cat, { includePlanned }).length,
  })).filter((entry) => entry.count > 0 || includePlanned);

  return (
    <main className="mx-auto max-w-[920px] px-5 pt-8 pb-14">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
          All categories
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {totalCount} tools across {visibleCategories.length} categories — every tool runs locally
          on your computer.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map(({ meta, count }) => (
          <button
            key={meta.id}
            type="button"
            onClick={() => onNavigate({ name: "category", category: meta.id })}
            className="flex min-h-[88px] cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent-tint-text)]">
              <CategoryIcon name={meta.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-base font-semibold text-[var(--text)]">{meta.title}</span>
                <span className="text-xs font-medium text-[var(--muted)]">
                  {count} {count === 1 ? "tool" : "tools"}
                </span>
              </span>
              <span className="mt-0.5 block truncate text-sm text-[var(--muted)]">
                {meta.subtitle}
              </span>
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
