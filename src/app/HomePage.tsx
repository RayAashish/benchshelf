import { useMemo } from "react";
import { ALL_CATEGORIES, HOME_CARDS, PRIVACY_LINE } from "../core/constants";
import { t } from "../core/i18n";
import {
  getAllTools,
  getToolById,
  getToolsByCategories,
  getToolsByCategory,
} from "../core/registry";
import type { ToolboxFile } from "../core/runtime/fileTypes";
import { useAppState } from "../core/state/appState";
import { CategoryIcon, DropZone, PinIcon } from "../core/ui";
import type { AppRoute } from "./router";

interface HomePageProps {
  includePlanned: boolean;
  onNavigate: (route: AppRoute) => void;
  onFileDropped: (file: ToolboxFile) => void;
}

export function HomePage({ includePlanned, onNavigate, onFileDropped }: HomePageProps) {
  const { pinnedIds, recentIds, clearRecent } = useAppState();

  const totalToolsCount = useMemo(() => getAllTools({ includePlanned }).length, [includePlanned]);

  const cardCounts = useMemo(
    () =>
      Object.fromEntries(
        HOME_CARDS.map((card) => [
          card.id,
          getToolsByCategories(card.categories, { includePlanned }).length,
        ])
      ),
    [includePlanned]
  );

  const visibleCategoryCount = useMemo(
    () =>
      ALL_CATEGORIES.filter(
        (cat) => includePlanned || getToolsByCategory(cat, { includePlanned: false }).length > 0
      ).length,
    [includePlanned]
  );

  const pinnedTools = useMemo(
    () =>
      pinnedIds
        .map((id) => getToolById(id, { includePlanned }))
        .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool)),
    [pinnedIds, includePlanned]
  );

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => getToolById(id, { includePlanned }))
        .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool)),
    [recentIds, includePlanned]
  );

  return (
    <main className="mx-auto max-w-[920px] px-5 pt-8 pb-14">
      <div className="mb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[34px]">
            {t("homeHeading")}
          </h1>
          <span
            data-testid="home-tool-count"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-semibold text-[var(--text)]"
          >
            {totalToolsCount} {totalToolsCount === 1 ? "tool" : "tools"}, all on your computer
          </span>
        </div>
        <p className="mt-2 text-base text-[var(--muted)]">{PRIVACY_LINE}</p>
      </div>

      {pinnedTools.length > 0 && (
        <section aria-labelledby="pinned-heading" className="mb-5" data-testid="pinned-row">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2
              id="pinned-heading"
              className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
            >
              <PinIcon className="h-3.5 w-3.5" filled />
              <span>{t("pinnedHeading")}</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ name: "settings" })}
              className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              Manage pins
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {pinnedTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)] shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
              >
                <span>{tool.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {recentTools.length > 0 && (
        <section aria-labelledby="recent-heading" className="mb-6" data-testid="recent-row">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2
              id="recent-heading"
              className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
            >
              {t("recentHeading")}
            </h2>
            <button
              type="button"
              onClick={clearRecent}
              className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              {t("clearRecent")}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate({ name: "tool", toolId: tool.id })}
                className="inline-flex min-h-[38px] cursor-pointer items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface)]"
              >
                {tool.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <DropZone
        onFilesSelected={(files) => {
          if (files[0]) onFileDropped(files[0]);
        }}
      />

      <section aria-labelledby="pick-a-task-heading" className="mt-8">
        <h2
          id="pick-a-task-heading"
          className="mb-3.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
        >
          {t("orPickATask")}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_CARDS.map((card) => {
            const count = cardCounts[card.id] ?? 0;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate({ name: "group", groupId: card.id })}
                className="flex min-h-[88px] cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent-tint-text)]">
                  <CategoryIcon name={card.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-[var(--text)]">{card.title}</span>
                    <span className="text-xs font-medium text-[var(--muted)]">{count}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-[var(--muted)]">
                    {card.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
            <button
              type="button"
              onClick={() => onNavigate({ name: "privacy" })}
              className="min-h-[36px] cursor-pointer rounded-lg px-2 py-1 hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: "help" })}
              className="min-h-[36px] cursor-pointer rounded-lg px-2 py-1 hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              Guides
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: "about" })}
              className="min-h-[36px] cursor-pointer rounded-lg px-2 py-1 hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              About Benchshelf
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ name: "categories" })}
            className="min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            {t("browseAllCategories")} ({visibleCategoryCount})
          </button>
        </div>
      </section>
    </main>
  );
}
