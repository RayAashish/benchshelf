import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PIN_LIMIT, RECENT_LIMIT } from "../constants";
import { t } from "../i18n";
import { getAllTools, resolvePrimaryToolId } from "../registry";
import { clearAllStoreValues, readStoreValue, writeStoreValue } from "../storage/localStore";
import { applyTheme, getSavedThemeMode, saveThemeMode, type ThemeMode } from "../theme";

export type TextSize = "normal" | "large" | "xlarge";

const STORE_KEYS = {
  pinnedIds: "pinnedIds",
  recentIds: "recentIds",
  textSize: "textSize",
  defaultOutputDir: "defaultOutputDir",
  askBeforeSaving: "askBeforeSaving",
  welcomeCompleted: "welcomeCompleted",
  collapsedGuides: "collapsedGuides",
  theme: "theme",
} as const;

export interface PinActionResult {
  ok: boolean;
  message?: string;
}

export interface AppStateContextValue {
  hydrated: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  defaultOutputDir: string | null;
  setDefaultOutputDir: (dir: string | null) => void;
  askBeforeSaving: boolean;
  setAskBeforeSaving: (ask: boolean) => void;
  pinnedIds: string[];
  pinNotice: string | null;
  dismissPinNotice: () => void;
  isPinned: (toolId: string) => boolean;
  togglePin: (toolId: string) => PinActionResult;
  movePin: (toolId: string, direction: "up" | "down") => void;
  reorderPins: (nextIds: string[]) => void;
  unpinAll: () => void;
  recentIds: string[];
  recordRecent: (toolId: string) => void;
  clearRecent: () => void;
  welcomeCompleted: boolean;
  showWelcomeModal: boolean;
  completeWelcome: () => void;
  reopenWelcome: () => void;
  isGuideOpen: (toolId: string) => boolean;
  toggleGuideOpen: (toolId: string) => void;
  clearAllLocalData: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function sanitizeValidToolIds(ids: unknown, limit: number): string[] {
  if (!Array.isArray(ids)) return [];
  const validSet = new Set(getAllTools().map((tool) => tool.id));
  const out: string[] = [];
  for (const raw of ids) {
    if (typeof raw !== "string") continue;
    const resolved = resolvePrimaryToolId(raw);
    if (!validSet.has(resolved) || out.includes(resolved)) continue;
    out.push(resolved);
    if (out.length >= limit) break;
  }
  return out;
}

export function applyTextSize(size: TextSize): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.textSize = size;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => getSavedThemeMode());
  const [textSize, setTextSizeState] = useState<TextSize>("normal");
  const [defaultOutputDir, setDefaultOutputDirState] = useState<string | null>(null);
  const [askBeforeSaving, setAskBeforeSavingState] = useState<boolean>(true);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const pinnedRef = useRef<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [welcomeCompleted, setWelcomeCompleted] = useState<boolean>(true);
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(false);
  const [collapsedGuides, setCollapsedGuides] = useState<Record<string, boolean>>({});
  const [pinNotice, setPinNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [
        storedPins,
        storedRecents,
        storedTextSize,
        storedOutDir,
        storedAsk,
        storedWelcome,
        storedGuides,
        storedTheme,
      ] = await Promise.all([
        readStoreValue<string[]>(STORE_KEYS.pinnedIds, []),
        readStoreValue<string[]>(STORE_KEYS.recentIds, []),
        readStoreValue<TextSize>(STORE_KEYS.textSize, "normal"),
        readStoreValue<string | null>(STORE_KEYS.defaultOutputDir, null),
        readStoreValue<boolean>(STORE_KEYS.askBeforeSaving, true),
        readStoreValue<boolean | null>(STORE_KEYS.welcomeCompleted, null),
        readStoreValue<Record<string, boolean>>(STORE_KEYS.collapsedGuides, {}),
        readStoreValue<ThemeMode | null>(STORE_KEYS.theme, null),
      ]);

      if (!active) return;

      const cleanPins = sanitizeValidToolIds(storedPins, PIN_LIMIT);
      const cleanRecents = sanitizeValidToolIds(storedRecents, RECENT_LIMIT);
      if (Array.isArray(storedPins) && cleanPins.length !== storedPins.length) {
        void writeStoreValue(STORE_KEYS.pinnedIds, cleanPins);
      }

      pinnedRef.current = cleanPins;
      setPinnedIds(cleanPins);
      setRecentIds(cleanRecents);

      const safeSize: TextSize =
        storedTextSize === "large" || storedTextSize === "xlarge" ? storedTextSize : "normal";
      setTextSizeState(safeSize);
      applyTextSize(safeSize);

      setDefaultOutputDirState(
        typeof storedOutDir === "string" && storedOutDir ? storedOutDir : null
      );
      setAskBeforeSavingState(storedAsk !== false);

      const hasDoneWelcome = storedWelcome === true;
      setWelcomeCompleted(hasDoneWelcome);
      setShowWelcomeModal(!hasDoneWelcome);

      setCollapsedGuides(storedGuides && typeof storedGuides === "object" ? storedGuides : {});

      if (storedTheme === "light" || storedTheme === "dark" || storedTheme === "system") {
        setThemeModeState(storedTheme);
        saveThemeMode(storedTheme);
        applyTheme(storedTheme);
      }

      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyTheme(themeMode);
    if (themeMode !== "system" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme("system");
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [themeMode]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    saveThemeMode(mode);
    applyTheme(mode);
    void writeStoreValue(STORE_KEYS.theme, mode);
  }, []);

  const setTextSize = useCallback((size: TextSize) => {
    setTextSizeState(size);
    applyTextSize(size);
    void writeStoreValue(STORE_KEYS.textSize, size);
  }, []);

  const setDefaultOutputDir = useCallback((dir: string | null) => {
    setDefaultOutputDirState(dir);
    void writeStoreValue(STORE_KEYS.defaultOutputDir, dir);
  }, []);

  const setAskBeforeSaving = useCallback((ask: boolean) => {
    setAskBeforeSavingState(ask);
    void writeStoreValue(STORE_KEYS.askBeforeSaving, ask);
  }, []);

  const isPinned = useCallback(
    (toolId: string) => pinnedIds.includes(resolvePrimaryToolId(toolId)),
    [pinnedIds]
  );

  const togglePin = useCallback((rawId: string): PinActionResult => {
    const toolId = resolvePrimaryToolId(rawId);
    setPinNotice(null);
    const current = pinnedRef.current;
    if (current.includes(toolId)) {
      const next = current.filter((id) => id !== toolId);
      pinnedRef.current = next;
      setPinnedIds(next);
      void writeStoreValue(STORE_KEYS.pinnedIds, next);
      return { ok: true };
    }
    if (current.length >= PIN_LIMIT) {
      const msg = t("pinLimitMessage");
      setPinNotice(msg);
      return { ok: false, message: msg };
    }
    const next = [...current, toolId];
    pinnedRef.current = next;
    setPinnedIds(next);
    void writeStoreValue(STORE_KEYS.pinnedIds, next);
    return { ok: true };
  }, []);

  const movePin = useCallback((rawId: string, direction: "up" | "down") => {
    const id = resolvePrimaryToolId(rawId);
    const current = pinnedRef.current;
    const idx = current.indexOf(id);
    if (idx < 0) return;
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    pinnedRef.current = next;
    setPinnedIds(next);
    void writeStoreValue(STORE_KEYS.pinnedIds, next);
  }, []);

  const reorderPins = useCallback((nextIds: string[]) => {
    const clean = sanitizeValidToolIds(nextIds, PIN_LIMIT);
    pinnedRef.current = clean;
    setPinnedIds(clean);
    void writeStoreValue(STORE_KEYS.pinnedIds, clean);
  }, []);

  const unpinAll = useCallback(() => {
    pinnedRef.current = [];
    setPinnedIds([]);
    setPinNotice(null);
    void writeStoreValue(STORE_KEYS.pinnedIds, []);
  }, []);

  const recordRecent = useCallback((rawId: string) => {
    const id = resolvePrimaryToolId(rawId);
    const valid = getAllTools().some((tool) => tool.id === id);
    if (!valid) return;
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((item) => item !== id)].slice(0, RECENT_LIMIT);
      void writeStoreValue(STORE_KEYS.recentIds, next);
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentIds([]);
    void writeStoreValue(STORE_KEYS.recentIds, []);
  }, []);

  const completeWelcome = useCallback(() => {
    setWelcomeCompleted(true);
    setShowWelcomeModal(false);
    void writeStoreValue(STORE_KEYS.welcomeCompleted, true);
  }, []);

  const reopenWelcome = useCallback(() => {
    setShowWelcomeModal(true);
  }, []);

  const isGuideOpen = useCallback(
    (toolId: string) => {
      const resolved = resolvePrimaryToolId(toolId);
      // Open by default the first time; remembers per tool once toggled
      return collapsedGuides[resolved] !== true;
    },
    [collapsedGuides]
  );

  const toggleGuideOpen = useCallback((toolId: string) => {
    const resolved = resolvePrimaryToolId(toolId);
    setCollapsedGuides((prev) => {
      const next = { ...prev, [resolved]: prev[resolved] !== true };
      void writeStoreValue(STORE_KEYS.collapsedGuides, next);
      return next;
    });
  }, []);

  const clearAllLocalData = useCallback(async () => {
    await clearAllStoreValues(Object.values(STORE_KEYS));
    pinnedRef.current = [];
    setPinnedIds([]);
    setRecentIds([]);
    setCollapsedGuides({});
    setDefaultOutputDirState(null);
    setAskBeforeSavingState(true);
    setTextSizeState("normal");
    applyTextSize("normal");
    setThemeModeState("system");
    applyTheme("system");
    setWelcomeCompleted(false);
    setShowWelcomeModal(false);
    setPinNotice(null);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      hydrated,
      themeMode,
      setThemeMode,
      textSize,
      setTextSize,
      defaultOutputDir,
      setDefaultOutputDir,
      askBeforeSaving,
      setAskBeforeSaving,
      pinnedIds,
      pinNotice,
      dismissPinNotice: () => setPinNotice(null),
      isPinned,
      togglePin,
      movePin,
      reorderPins,
      unpinAll,
      recentIds,
      recordRecent,
      clearRecent,
      welcomeCompleted,
      showWelcomeModal,
      completeWelcome,
      reopenWelcome,
      isGuideOpen,
      toggleGuideOpen,
      clearAllLocalData,
    }),
    [
      hydrated,
      themeMode,
      setThemeMode,
      textSize,
      setTextSize,
      defaultOutputDir,
      setDefaultOutputDir,
      askBeforeSaving,
      setAskBeforeSaving,
      pinnedIds,
      pinNotice,
      isPinned,
      togglePin,
      movePin,
      reorderPins,
      unpinAll,
      recentIds,
      recordRecent,
      clearRecent,
      welcomeCompleted,
      showWelcomeModal,
      completeWelcome,
      reopenWelcome,
      isGuideOpen,
      toggleGuideOpen,
      clearAllLocalData,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

const FALLBACK_STATE: AppStateContextValue = {
  hydrated: true,
  themeMode: "system",
  setThemeMode: () => {},
  textSize: "normal",
  setTextSize: () => {},
  defaultOutputDir: null,
  setDefaultOutputDir: () => {},
  askBeforeSaving: true,
  setAskBeforeSaving: () => {},
  pinnedIds: [],
  pinNotice: null,
  dismissPinNotice: () => {},
  isPinned: () => false,
  togglePin: () => ({ ok: true }),
  movePin: () => {},
  reorderPins: () => {},
  unpinAll: () => {},
  recentIds: [],
  recordRecent: () => {},
  clearRecent: () => {},
  welcomeCompleted: true,
  showWelcomeModal: false,
  completeWelcome: () => {},
  reopenWelcome: () => {},
  isGuideOpen: () => true,
  toggleGuideOpen: () => {},
  clearAllLocalData: async () => {},
};

export function useAppState(): AppStateContextValue {
  return useContext(AppStateContext) ?? FALLBACK_STATE;
}
