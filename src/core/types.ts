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

export interface Tool {
  id: string; // slug
  name: string;
  category: Category;
  description: string; // one plain-language sentence
  status: "ready" | "planned";
  accepts?: string[]; // file extensions (e.g. [".jpg", ".png"]), drives "drop a file" suggestions
  keywords: string[]; // for search
  component: React.ComponentType;
}
