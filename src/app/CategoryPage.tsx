import { CATEGORY_META, HOME_CARDS } from "../core/constants";
import { getToolsByCategories } from "../core/registry";
import { useAppState } from "../core/state/appState";
import type { Category, Tool } from "../core/types";
import { CategoryIcon, PinButton } from "../core/ui";
import type { AppRoute } from "./router";

interface CategoryPageProps {
  groupId?: string;
  category?: Category;
  includePlanned: boolean;
  onNavigate: (route: AppRoute) => void;
}

function ToolListRow({ tool, onOpen }: { tool: Tool; onOpen: (id: string) => void }) {
  return (
    <li className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)]">
      <button
        type="button"
        onClick={() => onOpen(tool.id)}
        className="flex min-h-[56px] flex-1 cursor-pointer items-center justify-between gap-4 rounded-xl px-3.5 py-2 text-left transition-colors hover:bg-[var(--surface-subtle)]"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-[var(--text)]">{tool.name}</span>
            {tool.status === "planned" && (
              <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                Planned
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{tool.description}</p>
        </div>
        <span className="shrink-0 text-sm font-medium text-[var(--accent-tint-text)]">Open</span>
      </button>
      <div className="shrink-0 pr-1.5">
        <PinButton toolId={tool.id} toolName={tool.name} size="sm" />
      </div>
    </li>
  );
}

export function CategoryPage({ groupId, category, includePlanned, onNavigate }: CategoryPageProps) {
  const { pinNotice, dismissPinNotice } = useAppState();
  const group = groupId ? HOME_CARDS.find((c) => c.id === groupId) : undefined;
  const categories: Category[] = group ? group.categories : category ? [category] : [];

  const title = group ? group.title : category ? CATEGORY_META[category].title : "Tools";
  const subtitle = group ? group.subtitle : category ? CATEGORY_META[category].subtitle : "";
  const icon = group ? group.icon : category ? CATEGORY_META[category].icon : "code";

  const tools = getToolsByCategories(categories, { includePlanned });
  const isFormsCapable = categories.includes("images") || categories.includes("pdf");
  const formsTools = isFormsCapable ? tools.filter((t) => t.featuredGroup === "forms") : [];
  const otherTools = isFormsCapable ? tools.filter((t) => t.featuredGroup !== "forms") : tools;

  const openTool = (toolId: string) => onNavigate({ name: "tool", toolId });

  return (
    <main className="mx-auto max-w-[780px] px-5 pt-8 pb-14">
      <div className="mb-6 flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent-tint-text)]">
          <CategoryIcon name={icon} className="h-6 w-6" />
        </span>
        <div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
              {title}
            </h1>
            <span className="text-sm font-medium text-[var(--muted)]">({tools.length})</span>
          </div>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{subtitle}</p>
        </div>
      </div>

      {pinNotice && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text)]"
        >
          <span>{pinNotice}</span>
          <button
            type="button"
            onClick={dismissPinNotice}
            className="min-h-[36px] cursor-pointer rounded-lg px-2 text-xs font-medium text-[var(--muted)]"
          >
            Dismiss
          </button>
        </div>
      )}

      {tools.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          No tools are available in this category yet.
        </div>
      ) : (
        <div className="space-y-8">
          {formsTools.length > 0 && (
            <section aria-labelledby="forms-group-heading">
              <div className="mb-3 flex items-center justify-between">
                <h2
                  id="forms-group-heading"
                  className="text-xs font-semibold tracking-wider text-[var(--accent-tint-text)] uppercase"
                >
                  For forms and applications ({formsTools.length})
                </h2>
              </div>
              <ul className="space-y-2.5">
                {formsTools.map((tool) => (
                  <ToolListRow key={tool.id} tool={tool} onOpen={openTool} />
                ))}
              </ul>
            </section>
          )}

          {otherTools.length > 0 && (
            <section aria-label="All tools in category">
              {formsTools.length > 0 && (
                <h2 className="mb-3 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                  All {title.toLowerCase()} ({otherTools.length})
                </h2>
              )}
              <ul className="space-y-2.5">
                {otherTools.map((tool) => (
                  <ToolListRow key={tool.id} tool={tool} onOpen={openTool} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
