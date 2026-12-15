import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { openBuyMeACoffee } from "../runtime/opener";
import type { ThemeMode } from "../theme";
import { BrandLogo } from "./BrandLogo";
import {
  ArrowLeftIcon,
  HelpCircleIcon,
  LockIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SlidersIcon,
  SunIcon,
} from "./Icons";

interface TopBarProps {
  variant: "home" | "subpage";
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenPalette: () => void;
  onGoHome: () => void;
  onOpenPrivacy: () => void;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

export function TopBar({
  variant,
  searchQuery,
  onSearchChange,
  onOpenPalette,
  onGoHome,
  onOpenPrivacy,
  onOpenHelp,
  onOpenSettings,
  themeMode,
  onThemeChange,
}: TopBarProps) {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const privacyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setThemeMenuOpen(false);
        setPrivacyOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!themeMenuOpen && !privacyOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
      if (privacyOpen && privacyRef.current && !privacyRef.current.contains(e.target as Node)) {
        setPrivacyOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [themeMenuOpen, privacyOpen]);

  const ThemeGlyph =
    themeMode === "light" ? SunIcon : themeMode === "dark" ? MoonIcon : MonitorIcon;

  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          {variant === "home" ? (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-1.5 text-lg font-bold tracking-tight text-[var(--text)]"
            >
              <BrandLogo className="h-6 w-6" />
              <span>{t("appName")}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>{t("allTools")}</span>
            </button>
          )}

          {/* Always-visible privacy chip */}
          <div ref={privacyRef} className="relative">
            <button
              type="button"
              aria-expanded={privacyOpen}
              aria-haspopup="dialog"
              data-testid="header-privacy-chip"
              onClick={() => setPrivacyOpen((open) => !open)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--success-border)] bg-[var(--success-surface)] px-3 py-1 text-xs font-medium text-[var(--success-text)] transition-colors hover:opacity-90"
            >
              <LockIcon className="h-3.5 w-3.5" />
              <span>{t("privacyChipLabel")}</span>
            </button>

            {privacyOpen && (
              <div
                role="dialog"
                aria-label="Local privacy assurance"
                className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm shadow-lg"
              >
                <p className="text-[var(--text)]">{t("privacyPopoverBody")}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPrivacyOpen(false);
                      onOpenPrivacy();
                    }}
                    className="min-h-[36px] cursor-pointer rounded-xl bg-[var(--accent-tint)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
                  >
                    {t("privacyLearnMore")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(false)}
                    className="min-h-[36px] cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {variant === "home" ? (
            <div className="relative w-48 sm:w-64">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchPlaceholder")}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] pr-12 pl-9 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
              />
              {!searchQuery && (
                <button
                  type="button"
                  onClick={onOpenPalette}
                  title="Open quick search palette (⌘K)"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <span className="sr-only">Open quick search palette</span>
                  <span aria-hidden="true">⌘K</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenPalette}
              title="Search tools (⌘K)"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              <SearchIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
              <span className="sr-only sm:hidden">Search tools</span>
              <kbd
                aria-hidden="true"
                className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium"
              >
                ⌘K
              </kbd>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Help"
            title="Help & tool guides"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <HelpCircleIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            title="Settings"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <SlidersIcon className="h-4 w-4" />
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Theme: Light / Dark / System"
              title="Theme: Light / Dark / System"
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
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {t("buyMeACoffee")}
          </button>
        </div>
      </div>
    </header>
  );
}
