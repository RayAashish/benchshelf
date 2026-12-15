import type { Category, Tool } from "./types";
import { rankTools, type SearchMatch, type SearchRankContext } from "./search/searchEngine";

interface ToolModule {
  tool?: Tool;
  default?: Tool;
}

const rawModules = import.meta.glob<ToolModule>("../tools/*/*/index.tsx", { eager: true });

const allRawTools: Tool[] = Object.entries(rawModules)
  .filter(([path]) => !path.includes("/_template/"))
  .map(([, mod]) => mod.tool ?? mod.default)
  .filter((item): item is Tool => Boolean(item && item.id && item.category))
  .sort((a, b) => a.name.localeCompare(b.name));

// Merge alias entries (sharesEngineWith / aliasOf) onto their primary tool's search aliases & keywords
const aliasTargets = new Map<string, string>();
const extraAliasesByPrimary = new Map<string, Set<string>>();

for (const entry of allRawTools) {
  if (entry.aliasOf) {
    aliasTargets.set(entry.id, entry.aliasOf);
    const set = extraAliasesByPrimary.get(entry.aliasOf) ?? new Set<string>();
    set.add(entry.name);
    set.add(entry.id.replace(/-/g, " "));
    for (const kw of entry.keywords) set.add(kw);
    extraAliasesByPrimary.set(entry.aliasOf, set);
  }
}

const discoveredTools: Tool[] = allRawTools.map((entry) => {
  const mergedAliases = extraAliasesByPrimary.get(entry.id);
  if (!mergedAliases) return entry;
  return {
    ...entry,
    aliases: Array.from(new Set([...(entry.aliases ?? []), ...mergedAliases])),
  };
});

export interface RegistryOptions {
  includePlanned?: boolean;
}

export function shouldShowPlannedFromLocation(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("showPlanned") === "1") return true;
    const hash = window.location.hash;
    const qIndex = hash.indexOf("?");
    if (qIndex >= 0) {
      const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
      if (hashParams.get("showPlanned") === "1") return true;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Returns distinct visible tools. Aliases (`aliasOf`) and `excluded` tools are never listed or counted twice.
 */
export function getAllTools(options: RegistryOptions = {}): Tool[] {
  const includePlanned = options.includePlanned ?? false;
  return discoveredTools.filter(
    (tool) =>
      !tool.aliasOf && tool.status !== "excluded" && (includePlanned || tool.status === "ready")
  );
}

export function getAllDiscoveredToolsIncludingPlanned(): Tool[] {
  return discoveredTools;
}

/** Resolves an alias ID (e.g. `qr-generator` -> `qr`) if present, otherwise returns `id`. */
export function resolvePrimaryToolId(id: string): string {
  return aliasTargets.get(id) ?? id;
}

export function getToolById(id: string, options: RegistryOptions = {}): Tool | undefined {
  const resolved = resolvePrimaryToolId(id);
  return getAllTools(options).find((tool) => tool.id === resolved);
}

export function getToolsByCategory(category: Category, options: RegistryOptions = {}): Tool[] {
  return getAllTools(options).filter((tool) => tool.category === category);
}

export function getToolsByCategories(
  categories: Category[],
  options: RegistryOptions = {}
): Tool[] {
  const set = new Set(categories);
  return getAllTools(options).filter((tool) => set.has(tool.category));
}

function normalizeExt(ext: string): string {
  const trimmed = ext.trim().toLowerCase();
  if (trimmed === "*") return "*";
  return trimmed.startsWith(".") ? trimmed : `.${trimmed}`;
}

/**
 * Matches tools that explicitly accept a file extension (e.g. ".jpg", "png"),
 * returning exact-extension matches first followed by wildcard ("*") tools.
 */
export function getToolsForExtension(ext: string, options: RegistryOptions = {}): Tool[] {
  const normalized = normalizeExt(ext);
  const alias = normalized === ".jpeg" ? ".jpg" : normalized === ".jpg" ? ".jpeg" : normalized;

  const exact: Tool[] = [];
  const wildcard: Tool[] = [];

  for (const tool of getAllTools(options)) {
    if (!tool.accepts || tool.accepts.length === 0) continue;
    const acceptsNormalized = tool.accepts.map(normalizeExt);
    if (acceptsNormalized.includes(normalized) || acceptsNormalized.includes(alias)) {
      exact.push(tool);
    } else if (acceptsNormalized.includes("*")) {
      wildcard.push(tool);
    }
  }

  return [...exact, ...wildcard];
}

export function searchToolsWithMatches(
  query: string,
  options: RegistryOptions & SearchRankContext = {}
): SearchMatch[] {
  const tools = getAllTools(options);
  return rankTools(tools, query, options);
}

export function searchTools(
  query: string,
  options: RegistryOptions & SearchRankContext = {}
): Tool[] {
  return searchToolsWithMatches(query, options).map((m) => m.tool);
}

export function getDefaultSuggestedTools(count = 3): Tool[] {
  const preferred = ["image-compress", "pdf-merge", "image-resize-exact", "json-formatter"];
  const all = getAllTools();
  const picked: Tool[] = [];
  for (const id of preferred) {
    const found = all.find((t) => t.id === id);
    if (found) picked.push(found);
  }
  for (const tool of all) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === tool.id)) picked.push(tool);
  }
  return picked.slice(0, count);
}
