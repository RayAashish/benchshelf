import { useMemo, useState } from "react";
import { ALL_CATEGORIES, CATEGORY_META } from "../core/constants";
import { getAllTools, searchTools } from "../core/registry";
import { useAppState } from "../core/state/appState";
import type { AppRoute } from "./router";

interface HelpPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HelpPage({ onNavigate }: HelpPageProps) {
  const [filter, setFilter] = useState("");
  const { reopenWelcome } = useAppState();

  const visibleTools = useMemo(() => {
    const trimmed = filter.trim();
    return trimmed ? searchTools(trimmed) : getAllTools();
  }, [filter]);

  const grouped = useMemo(() => {
    return ALL_CATEGORIES.map((cat) => ({
      meta: CATEGORY_META[cat],
      tools: visibleTools.filter((tool) => tool.category === cat),
    })).filter((g) => g.tools.length > 0);
  }, [visibleTools]);

  return (
    <main className="mx-auto max-w-[820px] px-5 pt-8 pb-16">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            Help &amp; tool guides
          </h1>
          <p className="mt-1 text-base text-[var(--muted)]">
            Plain-language guides for every ready tool, all stored locally.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              reopenWelcome();
              onNavigate({ name: "home" });
            }}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Welcome tour
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ name: "about" })}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            About Benchshelf
          </button>
        </div>
      </div>

      <div className="mb-6">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search all tool guides..."
          aria-label="Search tool guides"
          className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
        />
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          No tool guides matched &ldquo;{filter.trim()}&rdquo;.
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ meta, tools }) => (
            <section key={meta.id} aria-labelledby={`help-cat-${meta.id}`}>
              <h2
                id={`help-cat-${meta.id}`}
                className="mb-3 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
              >
                {meta.title} ({tools.length})
              </h2>
              <div className="space-y-3">
                {tools.map((tool) => (
                  <article
                    key={tool.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-[var(--text)]">{tool.name}</h3>
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                        className="min-h-[36px] cursor-pointer rounded-xl bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
                      >
                        Open tool
                      </button>
                    </div>
                    {tool.guide ? (
                      <div className="mt-2 space-y-2 text-sm">
                        <p className="text-[var(--muted)]">{tool.guide.whatItDoes}</p>
                        <ol className="list-decimal space-y-1 pl-5 text-xs text-[var(--text)]">
                          {tool.guide.steps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ol>
                        <p className="text-xs text-[var(--muted)]">
                          <strong className="text-[var(--text)]">Good to know:</strong>{" "}
                          {tool.guide.goodToKnow}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-[var(--muted)]">{tool.description}</p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
