import type { Category, Tool } from "./types";

interface ToolModule {
  tool?: Tool;
  default?: Tool;
}

const rawModules = import.meta.glob<ToolModule>("../tools/*/*/index.tsx", { eager: true });

const discoveredTools: Tool[] = Object.entries(rawModules)
  .filter(([path]) => !path.includes("/_template/"))
  .map(([, mod]) => mod.tool ?? mod.default)
  .filter((item): item is Tool => Boolean(item && item.id && item.category))
  .sort((a, b) => a.name.localeCompare(b.name));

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

export function getAllTools(options: RegistryOptions = {}): Tool[] {
  const includePlanned = options.includePlanned ?? false;
  return discoveredTools.filter((tool) => includePlanned || tool.status === "ready");
}

export function getAllDiscoveredToolsIncludingPlanned(): Tool[] {
  return discoveredTools;
}

export function getToolById(id: string, options: RegistryOptions = {}): Tool | undefined {
  return getAllTools(options).find((tool) => tool.id === id);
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

export function searchTools(query: string, options: RegistryOptions = {}): Tool[] {
  const q = query.trim().toLowerCase();
  const tools = getAllTools(options);
  if (!q) return tools;

  const terms = q.split(/\s+/).filter(Boolean);

  return tools
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const id = tool.id.toLowerCase();
      const desc = tool.description.toLowerCase();
      const cat = tool.category.toLowerCase();
      const keywords = tool.keywords.map((k) => k.toLowerCase());

      const matchesAll = terms.every(
        (term) =>
          name.includes(term) ||
          id.includes(term) ||
          desc.includes(term) ||
          cat.includes(term) ||
          keywords.some((k) => k.includes(term))
      );

      if (!matchesAll) return null;

      let score = 0;
      if (name === q || id === q) score += 100;
      if (name.startsWith(q)) score += 50;
      if (name.includes(q)) score += 25;
      if (keywords.some((k) => k === q)) score += 20;
      return { tool, score };
    })
    .filter((entry): entry is { tool: Tool; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map((entry) => entry.tool);
}
