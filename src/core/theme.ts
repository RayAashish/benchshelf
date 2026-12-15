export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const THEME_STORAGE_KEY = "benchshelf.theme";
const LEGACY_THEME_STORAGE_KEY = "toolbox.theme";

/**
 * Canonical color pairs tested for WCAG AA (>= 4.5:1) in tests/contrast.test.ts.
 * Keep synchronized with src/styles/tokens.css.
 */
export const THEME_TOKENS = {
  light: {
    bg: "#F7F6F3",
    surface: "#FFFFFF",
    surfaceSubtle: "#F0EFE9",
    border: "#E4E2DC",
    inputBorder: "#D6D4CD",
    text: "#1B1B1A",
    muted: "#5F5E5A",
    accent: "#2F5BEA",
    accentHover: "#254CCB",
    accentText: "#FFFFFF",
    accentTint: "#EAEFFE",
    accentTintText: "#2F5BEA",
    successSurface: "#EDF7F0",
    successBorder: "#BFE0C9",
    successText: "#3F5F49",
    errorSurface: "#FDF2F2",
    errorBorder: "#F2C6C6",
    errorText: "#9B2C2C",
    btnDarkBg: "#1B1B1A",
    btnDarkText: "#FFFFFF",
  },
  dark: {
    bg: "#151514",
    surface: "#1F1F1D",
    surfaceSubtle: "#282825",
    border: "#34332F",
    inputBorder: "#484640",
    text: "#F2F1ED",
    muted: "#A5A39B",
    accent: "#3B66F0",
    accentHover: "#3159DB",
    accentText: "#FFFFFF",
    accentTint: "#1E2847",
    accentTintText: "#7CA0FF",
    successSurface: "#16281D",
    successBorder: "#2A5438",
    successText: "#A7DFB7",
    errorSurface: "#2D1919",
    errorBorder: "#633131",
    errorText: "#F4A9A9",
    btnDarkBg: "#F2F1ED",
    btnDarkText: "#151514",
  },
} as const;

export function getSavedThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  try {
    const raw =
      window.localStorage.getItem(THEME_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return "system";
}

export function saveThemeMode(mode: ThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "system") {
    return getSystemTheme();
  }
  return mode;
}

export function applyTheme(mode: ThemeMode): ResolvedTheme {
  const resolved = resolveTheme(mode);
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    if (root.dataset.theme && root.dataset.theme !== resolved && typeof window !== "undefined") {
      root.dataset.themeSwitching = "1";
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          delete root.dataset.themeSwitching;
        });
      });
    }
    root.dataset.theme = resolved;
    root.dataset.themeMode = mode;
    root.style.colorScheme = resolved;
  }
  return resolved;
}
