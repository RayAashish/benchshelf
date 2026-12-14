import { ALL_CATEGORIES, HOME_CARDS } from "../core/constants";
import type { Category } from "../core/types";

export type AppRoute =
  | { name: "home" }
  | { name: "categories" }
  | { name: "group"; groupId: string }
  | { name: "category"; category: Category }
  | { name: "dropped" }
  | { name: "tool"; toolId: string };

export function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, "").split("?")[0].trim();
  if (!clean) return { name: "home" };

  const parts = clean.split("/");
  if (parts[0] === "categories") {
    return { name: "categories" };
  }
  if (parts[0] === "dropped") {
    return { name: "dropped" };
  }
  if (parts[0] === "group" && parts[1] && HOME_CARDS.some((c) => c.id === parts[1])) {
    return { name: "group", groupId: parts[1] };
  }
  if (parts[0] === "category" && parts[1] && (ALL_CATEGORIES as string[]).includes(parts[1])) {
    return { name: "category", category: parts[1] as Category };
  }
  if (parts[0] === "tool" && parts[1]) {
    return { name: "tool", toolId: parts[1] };
  }
  return { name: "home" };
}

export function routeToHash(route: AppRoute): string {
  switch (route.name) {
    case "home":
      return "#/";
    case "categories":
      return "#/categories";
    case "dropped":
      return "#/dropped";
    case "group":
      return `#/group/${route.groupId}`;
    case "category":
      return `#/category/${route.category}`;
    case "tool":
      return `#/tool/${route.toolId}`;
  }
}
