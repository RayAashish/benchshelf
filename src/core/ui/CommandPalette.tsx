import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_META } from "../constants";
import { t } from "../i18n";
import { getDefaultSuggestedTools, searchToolsWithMatches } from "../registry";
import { useAppState } from "../state/appState";
import { CloseIcon, SearchIcon } from "./Icons";
import { PinButton } from "./PinButton";

interface CommandPaletteProps {
  open: boolean;
  includePlanned: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string) => void;
}

export function HighlightedText({
  text,
  ranges,
}: {
  text: string;
  ranges: Array<{ start: number; end: number }>;
}) {
  if (!ranges.length) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (r.start > cursor) {
      parts.push(text.slice(cursor, r.start));
    }
    parts.push(
      <mark
        key={`${r.start}-${r.end}`}
        className="rounded bg-[var(--accent-tint)] px-0.5 font-semibold text-[var(--accent-tint-text)]"
      >
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  }
  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return <>{parts}</>;
}

export function CommandPalette({
  open,
  includePlanned,
  onClose,
  onSelectTool,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { pinnedIds, recentIds } = useAppState();

  const matches = useMemo(
    () =>
      searchToolsWithMatches(query, {
        includePlanned,
        pinnedIds,
        recentIds,
        limit: 8,
      }),
    [query, includePlanned, pinnedIds, recentIds]
  );

  const suggestions = useMemo(() => getDefaultSuggestedTools(3), []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev + 1) % matches.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev - 1 + matches.length) % matches.length : 0));
    } else if (e.key === "Enter" && matches[activeIndex]) {
      e.preventDefault();
      onSelectTool(matches[activeIndex].tool.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick tool search"
        data-testid="command-palette"
        onKeyDown={handleKeyDown}
        className="w-full max-w-[640px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
          <SearchIcon className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type what you want to do (e.g. shrink photo, passport, merge pdf)..."
            aria-label="Search palette input"
            className="min-h-[40px] flex-1 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {!query.trim() && (
            <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
              {pinnedIds.length > 0 ? "Pinned & recent tools" : "Popular tools"}
            </div>
          )}

          {matches.length === 0 ? (
            <div className="p-4 text-sm text-[var(--muted)]">
              <p>{t("noSearchResultsTitle", { query: query.trim() })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      onSelectTool(tool.id);
                      onClose();
                    }}
                    className="min-h-[36px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--input-border)]"
                  >
                    {tool.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul role="listbox" aria-label="Search matches" className="space-y-1">
              {matches.map(({ tool, matchedRanges }, idx) => {
                const selected = idx === activeIndex;
                return (
                  <li
                    key={tool.id}
                    role="option"
                    aria-selected={selected}
                    className={`flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition-colors ${
                      selected ? "bg-[var(--accent-tint)]" : "hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTool(tool.id);
                        onClose();
                      }}
                      className="min-h-[44px] flex-1 cursor-pointer px-2 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text)]">
                          <HighlightedText text={tool.name} ranges={matchedRanges} />
                        </span>
                        <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                          {CATEGORY_META[tool.category].title}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[var(--muted)]">
                        {tool.description}
                      </div>
                    </button>
                    <PinButton toolId={tool.id} toolName={tool.name} size="sm" />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-[11px] text-[var(--muted)]">
          <span>↑ ↓ to move · Enter to open · Esc to close</span>
          <span>100% local</span>
        </div>
      </div>
    </div>
  );
}
