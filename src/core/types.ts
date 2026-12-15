import type React from "react";

export type Category =
  | "images"
  | "pdf"
  | "media"
  | "data"
  | "developer"
  | "text"
  | "design"
  | "career"
  | "files"
  | "utilities"
  | "business"
  | "social"
  | "security";

export type ToolStatus = "ready" | "planned" | "excluded";
export type ToolTier = "v1" | "v2" | "planned" | "extra" | "excluded";

export interface ToolGuide {
  whatItDoes: string;
  steps: string[];
  tips: string[];
  goodToKnow: string;
}

export interface Tool {
  id: string; // slug
  name: string;
  category: Category;
  description: string; // one plain-language sentence
  status: ToolStatus;
  tier?: ToolTier;
  accepts?: string[]; // file extensions (e.g. [".jpg", ".png"]), drives "drop a file" suggestions
  keywords: string[]; // for search
  aliases?: string[]; // extra alternate names/slugs merged from sharesEngineWith entries
  aliasOf?: string; // primary tool id if this folder is an alias redirect
  featuredGroup?: "forms"; // highlights under "For forms and applications"
  guide?: ToolGuide; // required for all ready primary tools
  component: React.ComponentType;
}
