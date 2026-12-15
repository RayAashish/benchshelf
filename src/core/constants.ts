import type { Category } from "./types";

/**
 * The only outbound link in Toolbox. Opened in the user's default browser
 * strictly when the user clicks "Buy me a coffee".
 */
export const BUY_ME_A_COFFEE_URL = "https://buymeacoffee.com/benchshelf";
export const GITHUB_REPO_URL = "https://github.com/RayAashish/benchshelf";
export const GITHUB_ISSUES_URL = "https://github.com/RayAashish/benchshelf/issues/new";

export const APP_VERSION = typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.2.0";
export const GIT_COMMIT = typeof __GIT_COMMIT__ !== "undefined" ? __GIT_COMMIT__ : "dev";

export const PIN_LIMIT = 20;
export const RECENT_LIMIT = 8;

export const PRIVACY_LINE = "Everything works on your computer. Your files are never uploaded.";
export const TOOL_PRIVACY_LINE = "Your file stays on this computer.";
export const PRIVACY_POPOVER_BODY =
  "Everything runs on this computer. No uploads, no accounts, no tracking. It works with Wi-Fi turned off.";

export type CategoryIconName =
  | "image"
  | "pdf"
  | "media"
  | "text"
  | "code"
  | "calculator"
  | "design"
  | "files"
  | "security"
  | "career"
  | "social";

export interface HomeCategoryCard {
  id: string;
  title: string;
  subtitle: string;
  categories: Category[];
  icon: CategoryIconName;
}

/**
 * Six calm primary category cards displayed on the Home screen.
 * Remaining categories appear in the full category directory and search.
 */
export const HOME_CARDS: HomeCategoryCard[] = [
  {
    id: "photos",
    title: "Photos",
    subtitle: "Shrink, resize, convert",
    categories: ["images"],
    icon: "image",
  },
  {
    id: "pdf",
    title: "PDF files",
    subtitle: "Merge, split, compress",
    categories: ["pdf"],
    icon: "pdf",
  },
  {
    id: "media",
    title: "Video and audio",
    subtitle: "Trim, compress, convert",
    categories: ["media"],
    icon: "media",
  },
  {
    id: "text",
    title: "Text",
    subtitle: "Count, clean, format",
    categories: ["text"],
    icon: "text",
  },
  {
    id: "developer",
    title: "Developer",
    subtitle: "JSON, Base64, regex",
    categories: ["developer", "data"],
    icon: "code",
  },
  {
    id: "calculators",
    title: "Calculators",
    subtitle: "Money, units, dates",
    categories: ["utilities", "business"],
    icon: "calculator",
  },
];

export interface CategoryMeta {
  id: Category;
  title: string;
  subtitle: string;
  icon: CategoryIconName;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  images: {
    id: "images",
    title: "Photos",
    subtitle: "Shrink, resize, crop, and convert images",
    icon: "image",
  },
  pdf: {
    id: "pdf",
    title: "PDF files",
    subtitle: "Merge, split, compress, and convert PDFs",
    icon: "pdf",
  },
  media: {
    id: "media",
    title: "Video and audio",
    subtitle: "Trim, compress, and convert video or extract audio",
    icon: "media",
  },
  text: {
    id: "text",
    title: "Text",
    subtitle: "Count words, change case, sort, and clean text",
    icon: "text",
  },
  developer: {
    id: "developer",
    title: "Developer",
    subtitle: "Format JSON, encode Base64, test regex, inspect JWTs",
    icon: "code",
  },
  data: {
    id: "data",
    title: "Data",
    subtitle: "Convert between CSV, JSON, and YAML",
    icon: "code",
  },
  utilities: {
    id: "utilities",
    title: "Calculators & Utilities",
    subtitle: "QR codes, unit conversions, percentages, and loan EMI",
    icon: "calculator",
  },
  business: {
    id: "business",
    title: "Business",
    subtitle: "Create clean local invoices",
    icon: "calculator",
  },
  design: {
    id: "design",
    title: "Design",
    subtitle: "Convert colors and build CSS gradients",
    icon: "design",
  },
  files: {
    id: "files",
    title: "Files",
    subtitle: "Create and extract ZIP archives",
    icon: "files",
  },
  security: {
    id: "security",
    title: "Security & Privacy",
    subtitle: "Passwords, SHA-256 checksums, and EXIF metadata removal",
    icon: "security",
  },
  career: {
    id: "career",
    title: "Career",
    subtitle: "Build clean ATS-friendly résumés",
    icon: "career",
  },
  social: {
    id: "social",
    title: "Social",
    subtitle: "Social post and image helpers",
    icon: "social",
  },
};

export const ALL_CATEGORIES: Category[] = [
  "images",
  "pdf",
  "media",
  "text",
  "developer",
  "data",
  "utilities",
  "business",
  "design",
  "files",
  "security",
  "career",
  "social",
];
