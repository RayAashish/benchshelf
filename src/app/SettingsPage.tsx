import { useState } from "react";
import { PIN_LIMIT } from "../core/constants";
import { getToolById } from "../core/registry";
import { isTauri } from "../core/runtime/env";
import { pickDirectoryWithDialog } from "../core/runtime/fileTypes";
import { useAppState, type TextSize } from "../core/state/appState";
import type { ThemeMode } from "../core/theme";
import { ArrowDownIcon, ArrowUpIcon, CloseIcon, FolderIcon, SegmentedChoice } from "../core/ui";
import type { AppRoute } from "./router";

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const {
    themeMode,
    setThemeMode,
    textSize,
    setTextSize,
    defaultOutputDir,
    setDefaultOutputDir,
    askBeforeSaving,
    setAskBeforeSaving,
    pinnedIds,
    movePin,
    reorderPins,
    togglePin,
    unpinAll,
    clearAllLocalData,
    reopenWelcome,
  } = useAppState();

  const [dragId, setDragId] = useState<string | null>(null);
  const [dataClearedMessage, setDataClearedMessage] = useState<string | null>(null);

  const handleChooseFolder = async () => {
    const picked = await pickDirectoryWithDialog();
    if (picked) {
      setDefaultOutputDir(picked);
    }
  };

  const handleClearAllData = async () => {
    await clearAllLocalData();
    setDataClearedMessage("All saved preferences, pins, and recent tools have been cleared.");
  };

  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-16">
      <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">Settings</h1>
      <p className="mt-1 text-base text-[var(--muted)]">
        Preferences stay on this computer and never store file contents.
      </p>

      <div className="mt-7 space-y-6">
        {/* Theme & Accessibility */}
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold text-[var(--text)]">
            Display &amp; accessibility
          </h2>
          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
              Theme
            </div>
            <SegmentedChoice<ThemeMode>
              ariaLabel="Theme"
              value={themeMode}
              onChange={setThemeMode}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
              Text size
            </div>
            <SegmentedChoice<TextSize>
              ariaLabel="Text size"
              value={textSize}
              onChange={setTextSize}
              options={[
                { value: "normal", label: "Standard" },
                { value: "large", label: "Large" },
                { value: "xlarge", label: "Extra large" },
              ]}
            />
          </div>
        </section>

        {/* Save behaviour */}
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold text-[var(--text)]">Saving files</h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[var(--text)]">Default output folder</div>
              <div className="mt-0.5 truncate text-xs text-[var(--muted)]">
                {defaultOutputDir ?? "Not set (uses the standard save dialog)"}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {defaultOutputDir && (
                <button
                  type="button"
                  onClick={() => setDefaultOutputDir(null)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] px-3 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
                >
                  Clear folder
                </button>
              )}
              {isTauri() && (
                <button
                  type="button"
                  onClick={() => void handleChooseFolder()}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--input-border)]"
                >
                  <FolderIcon className="h-4 w-4" />
                  <span>Choose folder</span>
                </button>
              )}
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-4 py-2.5 text-sm">
            <span>Ask where to save every file (original files are never overwritten)</span>
            <input
              type="checkbox"
              checked={askBeforeSaving}
              onChange={(e) => setAskBeforeSaving(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        </section>

        {/* Pinned tools */}
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text)]">
                Pinned tools ({pinnedIds.length} / {PIN_LIMIT})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Drag items or use the arrows to reorder your pinned tools.
              </p>
            </div>
            {pinnedIds.length > 0 && (
              <button
                type="button"
                onClick={unpinAll}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] px-3.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                Unpin all
              </button>
            )}
          </div>

          {pinnedIds.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              No tools are pinned yet. Click the pin icon on any tool card to keep it handy on your
              home screen.
            </p>
          ) : (
            <ul className="space-y-2" aria-label="Pinned tools order">
              {pinnedIds.map((id, idx) => {
                const tool = getToolById(id);
                if (!tool) return null;
                return (
                  <li
                    key={id}
                    draggable
                    onDragStart={() => setDragId(id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (!dragId || dragId === id) return;
                      const next = pinnedIds.filter((item) => item !== dragId);
                      const targetIndex = next.indexOf(id);
                      next.splice(targetIndex, 0, dragId);
                      reorderPins(next);
                      setDragId(null);
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: "tool", toolId: id })}
                      className="min-h-[36px] flex-1 cursor-pointer text-left text-sm font-medium text-[var(--text)]"
                    >
                      {tool.name}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Move ${tool.name} up`}
                        onClick={() => movePin(id, "up")}
                        className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-40"
                      >
                        <ArrowUpIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pinnedIds.length - 1}
                        aria-label={`Move ${tool.name} down`}
                        onClick={() => movePin(id, "down")}
                        className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-40"
                      >
                        <ArrowDownIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Unpin ${tool.name}`}
                        onClick={() => togglePin(id)}
                        className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Your data */}
        <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold text-[var(--text)]">Your data</h2>
          <p className="text-sm text-[var(--muted)]">
            Benchshelf saves only your pinned tool IDs, recently used tool IDs, and display/save
            preferences locally in your app data folder. It never stores file contents, text inputs,
            or usage history off your computer.
          </p>
          {dataClearedMessage && (
            <div
              role="status"
              className="rounded-xl border border-[var(--success-border)] bg-[var(--success-surface)] px-3.5 py-2 text-xs font-medium text-[var(--success-text)]"
            >
              {dataClearedMessage}
            </div>
          )}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleClearAllData()}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--error-border)] bg-[var(--error-surface)] px-4 text-sm font-medium text-[var(--error-text)] hover:opacity-90"
            >
              Clear all local data
            </button>
            <button
              type="button"
              onClick={() => {
                reopenWelcome();
                onNavigate({ name: "home" });
              }}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--input-border)]"
            >
              Show welcome tour again
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
