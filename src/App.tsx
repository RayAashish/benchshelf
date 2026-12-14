import { useCallback, useEffect, useState } from "react";
import { CategoriesPage } from "./app/CategoriesPage";
import { CategoryPage } from "./app/CategoryPage";
import { DroppedFileView } from "./app/DroppedFileView";
import { HomePage } from "./app/HomePage";
import { SearchResultsView } from "./app/SearchResultsView";
import { parseHashRoute, routeToHash, type AppRoute } from "./app/router";
import { getToolById, shouldShowPlannedFromLocation } from "./core/registry";
import { FileTransferProvider, useFileTransfer } from "./core/runtime/fileContext";
import type { ToolboxFile } from "./core/runtime/fileTypes";
import { applyTheme, getSavedThemeMode, saveThemeMode, type ThemeMode } from "./core/theme";
import { TopBar } from "./core/ui";

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? parseHashRoute(window.location.hash) : { name: "home" }
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [droppedFile, setDroppedFile] = useState<ToolboxFile | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getSavedThemeMode());
  const { setPendingFile } = useFileTransfer();

  const includePlanned = shouldShowPlannedFromLocation();

  // Keep theme synced with system preference when set to "system"
  useEffect(() => {
    applyTheme(themeMode);
    if (themeMode !== "system" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme("system");
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [themeMode]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
    setSearchQuery("");
  }, []);

  const handleGoHome = useCallback(() => {
    setSearchQuery("");
    setDroppedFile(null);
    setPendingFile(null);
    navigate({ name: "home" });
  }, [navigate, setPendingFile]);

  const handleThemeChange = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
    saveThemeMode(mode);
    applyTheme(mode);
  }, []);

  const handleFileDroppedOnHome = useCallback(
    (file: ToolboxFile) => {
      setDroppedFile(file);
      navigate({ name: "dropped" });
    },
    [navigate]
  );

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
        return <HomePage onNavigate={navigate} onFileDropped={handleFileDroppedOnHome} />;
      case "categories":
        return <CategoriesPage includePlanned={includePlanned} onNavigate={navigate} />;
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
          return <HomePage onNavigate={navigate} onFileDropped={handleFileDroppedOnHome} />;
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
          <main>
            <ActiveComponent />
          </main>
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <TopBar
        variant={isHomeVariant ? "home" : "subpage"}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onGoHome={handleGoHome}
        themeMode={themeMode}
        onThemeChange={handleThemeChange}
      />
      {renderContent()}
    </div>
  );
}

export function App() {
  return (
    <FileTransferProvider>
      <AppShell />
    </FileTransferProvider>
  );
}

export default App;
