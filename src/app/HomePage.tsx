import { HOME_CARDS, PRIVACY_LINE } from "../core/constants";
import { CategoryIcon, DropZone } from "../core/ui";
import type { ToolboxFile } from "../core/runtime/fileTypes";
import type { AppRoute } from "./router";

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onFileDropped: (file: ToolboxFile) => void;
}

export function HomePage({ onNavigate, onFileDropped }: HomePageProps) {
  return (
    <main className="mx-auto max-w-[920px] px-5 pt-10 pb-14">
      <div className="mb-7">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[34px]">
          What would you like to do?
        </h1>
        <p className="mt-2 text-base text-[var(--muted)]">{PRIVACY_LINE}</p>
      </div>

      <DropZone
        onFilesSelected={(files) => {
          if (files[0]) onFileDropped(files[0]);
        }}
      />

      <section aria-labelledby="pick-a-task-heading" className="mt-9">
        <h2
          id="pick-a-task-heading"
          className="mb-3.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
        >
          OR PICK A TASK
        </h2>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate({ name: "group", groupId: card.id })}
              className="flex min-h-[84px] cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent-tint-text)]">
                <CategoryIcon name={card.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-[var(--text)]">
                  {card.title}
                </span>
                <span className="mt-0.5 block truncate text-sm text-[var(--muted)]">
                  {card.subtitle}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate({ name: "categories" })}
            className="min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            Browse all categories
          </button>
        </div>
      </section>
    </main>
  );
}
