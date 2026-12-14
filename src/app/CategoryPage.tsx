import { CATEGORY_META, HOME_CARDS } from "../core/constants";
import { getToolsByCategories } from "../core/registry";
import type { Category } from "../core/types";
import { CategoryIcon } from "../core/ui";
import type { AppRoute } from "./router";

interface CategoryPageProps {
  groupId?: string;
  category?: Category;
  includePlanned: boolean;
  onNavigate: (route: AppRoute) => void;
}

export function CategoryPage({ groupId, category, includePlanned, onNavigate }: CategoryPageProps) {
  const group = groupId ? HOME_CARDS.find((c) => c.id === groupId) : undefined;
  const categories: Category[] = group ? group.categories : category ? [category] : [];

  const title = group ? group.title : category ? CATEGORY_META[category].title : "Tools";
  const subtitle = group ? group.subtitle : category ? CATEGORY_META[category].subtitle : "";
  const icon = group ? group.icon : category ? CATEGORY_META[category].icon : "code";

  const tools = getToolsByCategories(categories, { includePlanned });

  return (
    <main className="mx-auto max-w-[780px] px-5 pt-8 pb-14">
      <div className="mb-6 flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent-tint-text)]">
          <CategoryIcon name={icon} className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{subtitle}</p>
        </div>
      </div>

      {tools.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          No tools are available in this category yet.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {tools.map((tool) => (
            <li key={tool.id}>
              <button
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-[var(--text)]">{tool.name}</span>
                    {tool.status === "planned" && (
                      <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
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
