import { useCallback, useEffect, useState } from "react";
import { AboutPage } from "./app/AboutPage";
import { CategoriesPage } from "./app/CategoriesPage";
import { CategoryPage } from "./app/CategoryPage";
import { DroppedFileView } from "./app/DroppedFileView";
import { HelpPage } from "./app/HelpPage";
import { HomePage } from "./app/HomePage";
import { PrivacyPage } from "./app/PrivacyPage";
import { SearchResultsView } from "./app/SearchResultsView";
import { SettingsPage } from "./app/SettingsPage";
import { WelcomeModal } from "./app/WelcomeModal";
import { parseHashRoute, routeToHash, type AppRoute } from "./app/router";
import { getToolById, shouldShowPlannedFromLocation } from "./core/registry";
import { FileTransferProvider, useFileTransfer } from "./core/runtime/fileContext";
import { fromBrowserFile, setSavePreferences, type ToolboxFile } from "./core/runtime/fileTypes";
import { AppStateProvider, useAppState } from "./core/state/appState";
import { ActiveToolProvider, CommandPalette, TopBar } from "./core/ui";

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? parseHashRoute(window.location.hash) : { name: "home" }
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [droppedFile, setDroppedFile] = useState<ToolboxFile | null>(null);
  const [windowDragOver, setWindowDragOver] = useState(false);
  const { setPendingFile } = useFileTransfer();
  const { themeMode, setThemeMode, defaultOutputDir, askBeforeSaving, recordRecent } =
    useAppState();

  const includePlanned = shouldShowPlannedFromLocation();

  useEffect(() => {
    setSavePreferences({ defaultOutputDir, askBeforeSaving });
  }, [defaultOutputDir, askBeforeSaving]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Global Cmd+K / Ctrl+K opens command palette from anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = useCallback(
    (next: AppRoute) => {
      const targetHash = routeToHash(next);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setRoute(next);
      setSearchQuery("");
      if (next.name === "tool") {
        const resolved = getToolById(next.toolId, { includePlanned });
        if (resolved && resolved.status === "ready") {
          recordRecent(resolved.id);
        }
        if (resolved && resolved.id !== next.toolId) {
          const canonicalHash = routeToHash({ name: "tool", toolId: resolved.id });
          if (window.location.hash !== canonicalHash) {
            window.location.hash = canonicalHash;
          }
          setRoute({ name: "tool", toolId: resolved.id });
        }
      }
    },
    [includePlanned, recordRecent]
  );

  const handleGoHome = useCallback(() => {
    setSearchQuery("");
    setDroppedFile(null);
    setPendingFile(null);
    navigate({ name: "home" });
  }, [navigate, setPendingFile]);

  const handleFileDroppedAnywhere = useCallback(
    (file: ToolboxFile) => {
      if (route.name === "tool") {
        setPendingFile(file);
        return;
      }
      setDroppedFile(file);
      navigate({ name: "dropped" });
    },
    [navigate, route.name, setPendingFile]
  );

  // Global Cmd+V / Ctrl+V image paste support outside editable inputs
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (isEditable) return;

      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        handleFileDroppedAnywhere(fromBrowserFile(files[0]));
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFileDroppedAnywhere]);

  const handlePickToolFromDropped = useCallback(
    (toolId: string) => {
      if (droppedFile) {
        setPendingFile(droppedFile);
      }
      navigate({ name: "tool", toolId });
    },
    [droppedFile, navigate, setPendingFile]
  );

  const isHomeVariant = route.name === "home";

  const renderContent = () => {
    if (isHomeVariant && searchQuery.trim().length > 0) {
      return (
        <SearchResultsView
          query={searchQuery}
          includePlanned={includePlanned}
          onClear={() => setSearchQuery("")}
          onNavigate={navigate}
        />
      );
    }

    switch (route.name) {
      case "home":
        return (
          <HomePage
            includePlanned={includePlanned}
            onNavigate={navigate}
            onFileDropped={handleFileDroppedAnywhere}
          />
        );
      case "categories":
        return <CategoriesPage includePlanned={includePlanned} onNavigate={navigate} />;
      case "privacy":
        return <PrivacyPage onNavigate={navigate} />;
      case "about":
        return <AboutPage onNavigate={navigate} />;
      case "help":
        return <HelpPage onNavigate={navigate} />;
      case "settings":
        return <SettingsPage onNavigate={navigate} />;
      case "group":
        return (
          <CategoryPage
            groupId={route.groupId}
            includePlanned={includePlanned}
            onNavigate={navigate}
          />
        );
      case "category":
        return (
          <CategoryPage
            category={route.category}
            includePlanned={includePlanned}
            onNavigate={navigate}
          />
        );
      case "dropped":
        if (!droppedFile) {
          return (
            <HomePage
              includePlanned={includePlanned}
              onNavigate={navigate}
              onFileDropped={handleFileDroppedAnywhere}
            />
          );
        }
        return (
          <DroppedFileView
            file={droppedFile}
            includePlanned={includePlanned}
            onReplaceFile={setDroppedFile}
            onPickTool={handlePickToolFromDropped}
            onBack={handleGoHome}
          />
        );
      case "tool": {
        const activeTool = getToolById(route.toolId, { includePlanned });
        if (!activeTool) {
          return (
            <main className="mx-auto max-w-[640px] px-5 py-12">
              <h1 className="text-2xl font-bold text-[var(--text)]">Tool not found</h1>
              <p className="mt-2 text-sm text-[var(--muted)]">
                We could not find that tool. It may still be planned for a future update.
              </p>
              <button
                type="button"
                onClick={handleGoHome}
                className="mt-5 min-h-[44px] cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text)]"
              >
                Back to all tools
              </button>
            </main>
          );
        }
        const ActiveComponent = activeTool.component;
        return (
          <ActiveToolProvider tool={activeTool}>
            <main>
              <ActiveComponent />
            </main>
          </ActiveToolProvider>
        );
      }
    }
  };

  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
      onDragOver={(e) => {
        if (e.dataTransfer?.types?.includes("Files")) {
          e.preventDefault();
          setWindowDragOver(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setWindowDragOver(false);
      }}
      onDrop={(e) => {
        setWindowDragOver(false);
        const files = e.dataTransfer?.files;
        if (
          files &&
          files.length > 0 &&
          !(e.target as HTMLElement)?.closest("[data-dropzone-local]")
        ) {
          e.preventDefault();
          handleFileDroppedAnywhere(fromBrowserFile(files[0]));
        }
      }}
    >
      <TopBar
        variant={isHomeVariant ? "home" : "subpage"}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenPalette={() => setPaletteOpen(true)}
        onGoHome={handleGoHome}
        onOpenPrivacy={() => navigate({ name: "privacy" })}
        onOpenHelp={() => navigate({ name: "help" })}
        onOpenSettings={() => navigate({ name: "settings" })}
        themeMode={themeMode}
        onThemeChange={setThemeMode}
      />

      {windowDragOver && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 z-40 flex items-center justify-center rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--accent-tint)]/80"
        >
          <span className="rounded-xl bg-[var(--surface)] px-5 py-3 text-base font-semibold text-[var(--text)] shadow">
            Drop your file anywhere to choose a tool
          </span>
        </div>
      )}

      {renderContent()}

      <CommandPalette
        open={paletteOpen}
        includePlanned={includePlanned}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={(toolId) => navigate({ name: "tool", toolId })}
      />

      <WelcomeModal />
    </div>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <FileTransferProvider>
        <AppShell />
      </FileTransferProvider>
    </AppStateProvider>
  );
}

export default App;
