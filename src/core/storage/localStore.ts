import { isTauri } from "../runtime/env";

const STORE_FILENAME = "benchshelf-settings.json";
const LOCAL_STORAGE_PREFIX = "benchshelf.store.";

let cachedTauriStore: {
  get: <T>(key: string) => Promise<T | undefined>;
  set: (key: string, value: unknown) => Promise<void>;
  delete: (key: string) => Promise<boolean>;
  clear: () => Promise<void>;
  save: () => Promise<void>;
} | null = null;

async function getTauriStore() {
  if (cachedTauriStore) return cachedTauriStore;
  const { load } = await import("@tauri-apps/plugin-store");
  const store = await load(STORE_FILENAME, { autoSave: true, defaults: {} });
  cachedTauriStore = store;
  return store;
}

/**
 * Reads a key from Tauri's app-data store in desktop mode, or localStorage in browser mode.
 * Never stores file contents or user documents — only UI preferences, pins, and tool IDs.
 */
export async function readStoreValue<T>(key: string, fallback: T): Promise<T> {
  if (isTauri()) {
    try {
      const store = await getTauriStore();
      const val = await store.get<T>(key);
      return val === undefined || val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeStoreValue<T>(key: string, value: T): Promise<void> {
  if (isTauri()) {
    try {
      const store = await getTauriStore();
      await store.set(key, value);
      await store.save();
    } catch {
      // Ignore write failures in restricted test environments
    }
    return;
  }
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export async function clearAllStoreValues(keys: string[]): Promise<void> {
  if (isTauri()) {
    try {
      const store = await getTauriStore();
      await store.clear();
      await store.save();
    } catch {
      // Ignore cleanup failures
    }
  }
  if (typeof window !== "undefined") {
    try {
      for (const k of keys) {
        window.localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}${k}`);
      }
      window.localStorage.removeItem("benchshelf.theme");
      window.localStorage.removeItem("toolbox.theme");
    } catch {
      // Ignore
    }
  }
}
