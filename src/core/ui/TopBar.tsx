import { useEffect, useRef, useState } from "react";
import { openBuyMeACoffee } from "../runtime/opener";
import type { ThemeMode } from "../theme";
import { ArrowLeftIcon, MonitorIcon, MoonIcon, SearchIcon, SunIcon } from "./Icons";

interface TopBarProps {
  variant: "home" | "subpage";
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onGoHome: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

export function TopBar({
  variant,
  searchQuery,
  onSearchChange,
  onGoHome,
  themeMode,
  onThemeChange,
}: TopBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Focus search on Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === "Escape") {
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close theme menu on outside click
  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [themeMenuOpen]);

  const ThemeGlyph =
    themeMode === "light" ? SunIcon : themeMode === "dark" ? MoonIcon : MonitorIcon;

  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-5 py-3">
        {variant === "home" ? (
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[44px] cursor-pointer rounded-xl px-1 text-lg font-bold tracking-tight text-[var(--text)]"
          >
            Toolbox
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>All tools</span>
          </button>
        )}

        <div className="flex items-center gap-2.5">
          {variant === "home" && (
            <div className="relative w-56 sm:w-72">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tools"
                aria-label="Search tools"
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] pr-14 pl-9 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
              />
              {!searchQuery && (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--muted)]"
                >
                  ⌘K
                </kbd>
              )}
            </div>
          )}

          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Theme settings"
              aria-haspopup="menu"
              aria-expanded={themeMenuOpen}
              onClick={() => setThemeMenuOpen((open) => !open)}
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
            >
              <ThemeGlyph className="h-4 w-4" />
            </button>

            {themeMenuOpen && (
              <div
                role="menu"
                aria-label="Choose theme"
                className="absolute right-0 z-30 mt-2 w-40 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg"
              >
                {(
                  [
                    { id: "system", label: "System", Icon: MonitorIcon },
                    { id: "light", label: "Light", Icon: SunIcon },
                    { id: "dark", label: "Dark", Icon: MoonIcon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = themeMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onThemeChange(id);
                        setThemeMenuOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium transition-colors ${
                        active
                          ? "bg-[var(--accent-tint)] text-[var(--accent-tint-text)]"
                          : "text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => void openBuyMeACoffee()}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            Buy me a coffee
          </button>
        </div>
      </div>
    </header>
  );
}
