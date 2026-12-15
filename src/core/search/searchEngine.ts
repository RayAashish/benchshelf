import MiniSearch from "minisearch";
import type { Tool } from "../types";
import { SEARCH_SYNONYMS } from "./synonyms";

export interface SearchRankContext {
  pinnedIds?: string[];
  recentIds?: string[];
  limit?: number;
}

export interface SearchMatch {
  tool: Tool;
  score: number;
  matchedRanges: Array<{ start: number; end: number }>;
}

/** Normalizes text by removing diacritics and lowering case. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Simple English plural/singular stemmer for common tool words. */
function singularizeToken(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith("ies") && token.length > 4) return `${token.slice(0, -3)}y`;
  if (token.endsWith("sses")) return token.slice(0, -2);
  if (token.endsWith("ches") || token.endsWith("shes") || token.endsWith("xes")) {
    return token.slice(0, -2);
  }
  if (token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("us")) {
    return token.slice(0, -1);
  }
  return token;
}

function tokenizeNormalized(text: string): string[] {
  return normalizeSearchText(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(singularizeToken);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = new Array(b.length + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev, dp[j], dp[j - 1]) + 1;
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function expandSynonyms(
  rawQuery: string,
  queryTokens: string[]
): {
  expandedTerms: Set<string>;
  preferredToolIds: Set<string>;
} {
  const normQuery = normalizeSearchText(rawQuery);
  const expandedTerms = new Set<string>();
  const preferredToolIds = new Set<string>();

  for (const entry of SEARCH_SYNONYMS) {
    const phraseNorm = normalizeSearchText(entry.phrase);
    const phraseTokens = tokenizeNormalized(entry.phrase);
    const matched =
      normQuery.includes(phraseNorm) ||
      (phraseTokens.length === 1 &&
        queryTokens.some(
          (qt) =>
            qt === phraseTokens[0] || (qt.length >= 4 && levenshtein(qt, phraseTokens[0]) <= 1)
        ));
    if (matched) {
      for (const term of entry.terms) {
        expandedTerms.add(singularizeToken(normalizeSearchText(term)));
      }
      for (const pid of entry.preferredIds ?? []) {
        preferredToolIds.add(pid);
      }
    }
  }

  return { expandedTerms, preferredToolIds };
}

interface IndexedDoc {
  id: string;
  name: string;
  aliasesText: string;
  keywordsText: string;
  description: string;
  guideText: string;
  category: string;
}

function buildSearchIndex(tools: Tool[]): MiniSearch<IndexedDoc> {
  const ms = new MiniSearch<IndexedDoc>({
    fields: ["name", "aliasesText", "keywordsText", "description", "guideText", "category"],
    storeFields: ["id"],
    processTerm: (term) => singularizeToken(normalizeSearchText(term)),
    searchOptions: {
      boost: {
        name: 6,
        aliasesText: 4.5,
        keywordsText: 3.5,
        category: 2,
        description: 1.5,
        guideText: 0.7,
      },
      fuzzy: 0.25,
      prefix: true,
    },
  });

  const docs: IndexedDoc[] = tools.map((tool) => ({
    id: tool.id,
    name: tool.name,
    aliasesText: (tool.aliases ?? []).join(" "),
    keywordsText: [tool.id.replace(/-/g, " "), ...tool.keywords].join(" "),
    description: tool.description,
    guideText: tool.guide
      ? [
          tool.guide.whatItDoes,
          ...tool.guide.steps,
          ...tool.guide.tips,
          tool.guide.goodToKnow,
        ].join(" ")
      : "",
    category: tool.category,
  }));

  ms.addAll(docs);
  return ms;
}

export function findMatchRanges(
  text: string,
  query: string
): Array<{ start: number; end: number }> {
  const cleanTokens = normalizeSearchText(query)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
  if (cleanTokens.length === 0) return [];
  const lower = normalizeSearchText(text);
  const ranges: Array<{ start: number; end: number }> = [];

  for (const token of cleanTokens) {
    let idx = 0;
    while (idx < lower.length) {
      const hit = lower.indexOf(token, idx);
      if (hit < 0) break;
      ranges.push({ start: hit, end: hit + token.length });
      idx = hit + token.length;
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: Array<{ start: number; end: number }> = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && r.start <= prev.end) {
      prev.end = Math.max(prev.end, r.end);
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

export function rankTools(
  tools: Tool[],
  query: string,
  context: SearchRankContext = {}
): SearchMatch[] {
  const trimmed = query.trim();
  const pinnedSet = new Set(context.pinnedIds ?? []);
  const recentOrder = new Map<string, number>();
  (context.recentIds ?? []).forEach((id, i) => recentOrder.set(id, i));

  if (!trimmed) {
    const ordered = [...tools].sort((a, b) => {
      const aPin = pinnedSet.has(a.id) ? 0 : 1;
      const bPin = pinnedSet.has(b.id) ? 0 : 1;
      if (aPin !== bPin) return aPin - bPin;
      const aRec = recentOrder.get(a.id) ?? 999;
      const bRec = recentOrder.get(b.id) ?? 999;
      if (aRec !== bRec) return aRec - bRec;
      return a.name.localeCompare(b.name);
    });
    const limited = context.limit ? ordered.slice(0, context.limit) : ordered;
    return limited.map((tool) => ({ tool, score: 0, matchedRanges: [] }));
  }

  const normQuery = normalizeSearchText(trimmed);
  const queryTokens = tokenizeNormalized(trimmed);
  const { expandedTerms, preferredToolIds } = expandSynonyms(trimmed, queryTokens);

  const ms = buildSearchIndex(tools);
  const miniScores = new Map<string, number>();

  for (const hit of ms.search(normQuery, { combineWith: "OR" })) {
    miniScores.set(String(hit.id), hit.score);
  }
  if (expandedTerms.size > 0) {
    const synQuery = Array.from(expandedTerms).join(" ");
    for (const hit of ms.search(synQuery, { combineWith: "OR" })) {
      const id = String(hit.id);
      miniScores.set(id, (miniScores.get(id) ?? 0) + hit.score * 0.65);
    }
  }

  const scored: SearchMatch[] = [];

  for (const tool of tools) {
    const nameNorm = normalizeSearchText(tool.name);
    const idNorm = normalizeSearchText(tool.id);
    const idSpaced = idNorm.replace(/-/g, " ");
    const aliasesNorm = (tool.aliases ?? []).map((a) => normalizeSearchText(a));
    const nameTokens = tokenizeNormalized(tool.name);
    const keyTokens = tokenizeNormalized(
      [tool.id, ...tool.keywords, ...(tool.aliases ?? [])].join(" ")
    );
    const descTokens = tokenizeNormalized(tool.description);
    const guideTokens = tool.guide
      ? tokenizeNormalized(
          [
            tool.guide.whatItDoes,
            ...tool.guide.steps,
            ...tool.guide.tips,
            tool.guide.goodToKnow,
          ].join(" ")
        )
      : [];

    let score = 0;

    // 1. Exact name / ID / alias match
    if (
      nameNorm === normQuery ||
      idNorm === normQuery ||
      idSpaced === normQuery ||
      aliasesNorm.includes(normQuery)
    ) {
      score += 1000;
    }

    // 2. Prefix match (ordered & phrase-level)
    if (
      nameNorm.startsWith(normQuery) ||
      idNorm.startsWith(normQuery) ||
      idSpaced.startsWith(normQuery) ||
      aliasesNorm.some((a) => a.startsWith(normQuery))
    ) {
      score += 450;
    }

    // Token-by-token prefix, word-order invariant, and fuzzy match
    let matchedQueryTokens = 0;
    let exactTokenHits = 0;
    let fuzzyTokenHits = 0;

    for (const qt of queryTokens) {
      if (nameTokens.includes(qt)) {
        exactTokenHits++;
        matchedQueryTokens++;
        score += 130;
      } else if (nameTokens.some((nt) => nt.startsWith(qt))) {
        matchedQueryTokens++;
        score += 95;
      } else if (keyTokens.includes(qt) || keyTokens.some((kt) => kt.startsWith(qt))) {
        matchedQueryTokens++;
        score += 75;
      } else if (
        qt.length >= 4 &&
        [...nameTokens, ...keyTokens].some(
          (cand) => levenshtein(qt, cand) <= (qt.length >= 7 ? 2 : 1)
        )
      ) {
        fuzzyTokenHits++;
        matchedQueryTokens++;
        score += 55;
      } else if (descTokens.includes(qt) || descTokens.some((dt) => dt.startsWith(qt))) {
        matchedQueryTokens++;
        score += 32;
      } else if (guideTokens.includes(qt)) {
        matchedQueryTokens++;
        score += 16;
      }
    }

    // Bonus when ALL query tokens matched (handles word-order swap like "pdf merge" / "merge pdf")
    if (queryTokens.length > 1 && matchedQueryTokens === queryTokens.length) {
      score += 240;
    } else if (
      queryTokens.length > 1 &&
      matchedQueryTokens >= Math.ceil(queryTokens.length * 0.6)
    ) {
      score += 90;
    }
    void exactTokenHits;
    void fuzzyTokenHits;

    // 3. Synonym & preferred intent boost
    if (preferredToolIds.has(tool.id)) {
      score += 220;
    }
    let synonymHits = 0;
    for (const syn of expandedTerms) {
      if (nameTokens.includes(syn) || keyTokens.includes(syn)) {
        synonymHits++;
      } else if (descTokens.includes(syn)) {
        synonymHits += 0.5;
      }
    }
    if (synonymHits > 0) {
      score += synonymHits * 42;
    }

    // 4. MiniSearch BM25 + fuzzy contribution
    const msScore = miniScores.get(tool.id) ?? 0;
    if (msScore > 0) {
      score += Math.min(180, msScore * 12);
    }

    if (score < 28) continue;

    // 5. Tie-break boost for pinned & recently used tools
    if (pinnedSet.has(tool.id)) score += 12;
    if (recentOrder.has(tool.id)) {
      score += Math.max(2, 10 - (recentOrder.get(tool.id) ?? 0));
    }

    scored.push({
      tool,
      score,
      matchedRanges: findMatchRanges(tool.name, trimmed),
    });
  }

  scored.sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
  return context.limit ? scored.slice(0, context.limit) : scored;
}
