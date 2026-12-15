import { encodeRgbaToImageBytes } from "./imageEffectsEngine";

const HTTPS_PREFIX = ["https", "://"].join("");

export interface SocialPlatformPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  note: string;
}

export const SOCIAL_IMAGE_PRESETS: Record<string, SocialPlatformPreset[]> = {
  "instagram-post-image": [
    {
      id: "ig-square",
      label: "Square (1:1)",
      width: 1080,
      height: 1080,
      note: "Classic 1080×1080 feed post",
    },
    {
      id: "ig-portrait",
      label: "Portrait (4:5)",
      width: 1080,
      height: 1350,
      note: "Tallest 1080×1350 feed post",
    },
    {
      id: "ig-landscape",
      label: "Landscape",
      width: 1080,
      height: 566,
      note: "Wide 1080×566 photo",
    },
  ],
  "instagram-story-image": [
    {
      id: "ig-story",
      label: "Story / Reel (9:16)",
      width: 1080,
      height: 1920,
      note: "Leave top/bottom 250px clear for UI overlays",
    },
  ],
  "linkedin-banner-image": [
    {
      id: "li-profile",
      label: "Profile Banner",
      width: 1584,
      height: 396,
      note: "4:1 personal profile cover",
    },
    {
      id: "li-company",
      label: "Company Cover",
      width: 1128,
      height: 191,
      note: "Company page header",
    },
  ],
  "linkedin-post-image": [
    {
      id: "li-link",
      label: "Wide Post (1.91:1)",
      width: 1200,
      height: 627,
      note: "Standard link/article preview",
    },
    {
      id: "li-square",
      label: "Square Post (1:1)",
      width: 1200,
      height: 1200,
      note: "Clean square feed image",
    },
  ],
  "x-header-image": [
    {
      id: "x-header",
      label: "Profile Header (3:1)",
      width: 1500,
      height: 500,
      note: "Avoid bottom-left corner where avatar sits",
    },
  ],
  "x-post-image": [
    {
      id: "x-16-9",
      label: "Wide (16:9)",
      width: 1600,
      height: 900,
      note: "Full-bleed 16:9 timeline image",
    },
    { id: "x-square", label: "Square (1:1)", width: 1200, height: 1200, note: "Crisp square post" },
  ],
  "youtube-banner-image": [
    {
      id: "yt-banner",
      label: "Channel Banner (16:9)",
      width: 2560,
      height: 1440,
      note: "Center 1546×423 area is visible on all screens",
    },
  ],
  "youtube-thumbnail-image": [
    {
      id: "yt-thumb",
      label: "HD Thumbnail (16:9)",
      width: 1280,
      height: 720,
      note: "Recommended 1280×720 (< 2 MB)",
    },
  ],
  "profile-picture-maker": [
    {
      id: "avatar-800",
      label: "High Res (800×800)",
      width: 800,
      height: 800,
      note: "Circular frame preview",
    },
    {
      id: "avatar-400",
      label: "Standard (400×400)",
      width: 400,
      height: 400,
      note: "Compact avatar",
    },
  ],
  "social-image-resizer": [
    { id: "ig-post", label: "Instagram Post", width: 1080, height: 1350, note: "4:5 feed" },
    { id: "ig-story", label: "Story / Reel", width: 1080, height: 1920, note: "9:16" },
    { id: "li-post", label: "LinkedIn Post", width: 1200, height: 627, note: "1.91:1" },
    { id: "yt-thumb", label: "YouTube Thumb", width: 1280, height: 720, note: "16:9" },
  ],
  "social-image-maker": [
    {
      id: "card-square",
      label: "Square Card",
      width: 1080,
      height: 1080,
      note: "Quote / announcement card",
    },
    {
      id: "card-wide",
      label: "Wide Card (16:9)",
      width: 1280,
      height: 720,
      note: "Blog / social share graphic",
    },
  ],
};

export interface CropGeometry {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export function computeSocialCropGeometry(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  fit: "cover" | "contain"
): CropGeometry {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    throw new Error("Image and target dimensions must be positive.");
  }
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;

  if (fit === "cover") {
    if (srcRatio > dstRatio) {
      const sw = srcH * dstRatio;
      return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH, dx: 0, dy: 0, dw: dstW, dh: dstH };
    }
    const sh = srcW / dstRatio;
    return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh, dx: 0, dy: 0, dw: dstW, dh: dstH };
  }

  if (srcRatio > dstRatio) {
    const dh = dstW / srcRatio;
    return { sx: 0, sy: 0, sw: srcW, sh: srcH, dx: 0, dy: (dstH - dh) / 2, dw: dstW, dh };
  }
  const dw = dstH * srcRatio;
  return { sx: 0, sy: 0, sw: srcW, sh: srcH, dx: (dstW - dw) / 2, dy: 0, dw, dh: dstH };
}

export async function renderSocialImageFromBlob(
  sourceBytes: Uint8Array,
  mimeHint: string,
  opts: {
    width: number;
    height: number;
    fit: "cover" | "contain";
    background?: string;
    circular?: boolean;
    borderColor?: string;
    format?: "png" | "jpg";
  }
): Promise<Uint8Array> {
  if (typeof document === "undefined") {
    throw new Error("Canvas image rendering requires a browser or desktop view.");
  }
  const blob = new Blob([Uint8Array.from(sourceBytes)], { type: mimeHint || "image/png" });
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize drawing canvas.");

  ctx.fillStyle = opts.background || "#FFFFFF";
  ctx.fillRect(0, 0, opts.width, opts.height);

  if (opts.circular) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      opts.width / 2,
      opts.height / 2,
      Math.min(opts.width, opts.height) / 2 - 8,
      0,
      Math.PI * 2
    );
    ctx.closePath();
    ctx.clip();
  }

  const g = computeSocialCropGeometry(
    bitmap.width,
    bitmap.height,
    opts.width,
    opts.height,
    opts.fit
  );
  ctx.drawImage(bitmap, g.sx, g.sy, g.sw, g.sh, g.dx, g.dy, g.dw, g.dh);

  if (opts.circular) {
    ctx.restore();
    if (opts.borderColor) {
      ctx.strokeStyle = opts.borderColor;
      ctx.lineWidth = Math.max(6, Math.round(opts.width * 0.025));
      ctx.beginPath();
      ctx.arc(
        opts.width / 2,
        opts.height / 2,
        Math.min(opts.width, opts.height) / 2 - ctx.lineWidth / 2,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
  }
  bitmap.close?.();

  const imgData = ctx.getImageData(0, 0, opts.width, opts.height);
  return encodeRgbaToImageBytes(
    imgData.data,
    opts.width,
    opts.height,
    opts.format === "jpg" ? "jpg" : "png",
    0.92
  );
}

export async function renderSocialQuoteCardImage(opts: {
  width: number;
  height: number;
  headline: string;
  subtitle: string;
  bgStart: string;
  bgEnd: string;
  textColor: string;
}): Promise<Uint8Array> {
  if (typeof document === "undefined") {
    throw new Error("Card rendering requires a canvas environment.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize drawing canvas.");

  const grad = ctx.createLinearGradient(0, 0, opts.width, opts.height);
  grad.addColorStop(0, opts.bgStart);
  grad.addColorStop(1, opts.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, opts.width, opts.height);

  ctx.fillStyle = opts.textColor;
  const pad = Math.round(opts.width * 0.09);
  ctx.font = `700 ${Math.round(opts.height * 0.065)}px Inter, -apple-system, sans-serif`;
  ctx.fillText(
    (opts.headline || "Calm local tools").slice(0, 48),
    pad,
    Math.round(opts.height * 0.45),
    opts.width - pad * 2
  );
  ctx.font = `500 ${Math.round(opts.height * 0.036)}px Inter, -apple-system, sans-serif`;
  ctx.fillText(
    (opts.subtitle || "Made on my computer").slice(0, 72),
    pad,
    Math.round(opts.height * 0.57),
    opts.width - pad * 2
  );

  const imgData = ctx.getImageData(0, 0, opts.width, opts.height);
  return encodeRgbaToImageBytes(imgData.data, opts.width, opts.height, "png", 0.95);
}

// ---------- Social Text & Link Utilities ----------

export function formatSocialCaption(
  text: string,
  opts: { platform?: "instagram" | "linkedin" | "x"; preserveBlankLines?: boolean } = {}
): {
  formatted: string;
  charCount: number;
  limit: number;
  exceedsLimit: boolean;
  hookPreview: string;
} {
  const limits = { instagram: 2200, linkedin: 3000, x: 280 };
  const limit = limits[opts.platform ?? "instagram"];
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  const formatted =
    opts.preserveBlankLines !== false
      ? normalized.replace(/\n\n+/g, "\n\u2063\n")
      : normalized.replace(/\n{3,}/g, "\n\n");
  const hookPreview = normalized.slice(0, 125) + (normalized.length > 125 ? "…" : "");
  return {
    formatted,
    charCount: formatted.length,
    limit,
    exceedsLimit: formatted.length > limit,
    hookPreview,
  };
}

export function formatSocialLineBreaks(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => (line.trim() === "" ? "\u2063" : line.trimEnd()))
    .join("\n")
    .trim();
}

export function formatHashtags(
  input: string,
  opts: { style?: "lower" | "camel"; maxCount?: number } = {}
): { tags: string[]; formatted: string; count: number; overLimit: boolean } {
  if (!input.trim()) {
    throw new Error("Enter words, comma-separated topics, or existing hashtags.");
  }
  const splitter = input.includes("#") ? /[\n,;\s]+/ : /[\n,;]+/;
  const chunks = input
    .split(splitter)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const chunk of chunks) {
    const clean = chunk.replace(/^#+/, "").trim();
    const words = clean
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z0-9_]/g, ""))
      .filter(Boolean);
    if (words.length === 0) continue;
    const tagBody =
      opts.style === "camel"
        ? words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("")
        : words.map((w) => w.toLowerCase()).join("");
    if (!tagBody) continue;
    const key = tagBody.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      tags.push(`#${tagBody}`);
    }
  }

  const maxCount = opts.maxCount && opts.maxCount > 0 ? opts.maxCount : tags.length;
  const sliced = tags.slice(0, maxCount);
  return {
    tags: sliced,
    formatted: sliced.join(" "),
    count: sliced.length,
    overLimit: sliced.length > 30,
  };
}

export function organizeHashtags(rawInput: string): {
  uniqueCount: number;
  grouped: { short: string[]; medium: string[]; descriptive: string[] };
  readyBlock: string;
} {
  const { tags } = formatHashtags(rawInput, { style: "lower" });
  const short = tags.filter((t) => t.length <= 8);
  const medium = tags.filter((t) => t.length > 8 && t.length <= 15);
  const descriptive = tags.filter((t) => t.length > 15);
  return {
    uniqueCount: tags.length,
    grouped: { short, medium, descriptive },
    readyBlock: tags.join(" "),
  };
}

export function countSocialMetrics(text: string): {
  characters: number;
  words: number;
  hashtags: number;
  mentions: number;
  platforms: Array<{ name: string; limit: number; remaining: number; fits: boolean }>;
} {
  const characters = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hashtags = (text.match(/#[a-zA-Z0-9_]+/g) ?? []).length;
  const mentions = (text.match(/@[a-zA-Z0-9_.]+/g) ?? []).length;
  const specs = [
    { name: "X / Twitter Post", limit: 280 },
    { name: "Bluesky Post", limit: 300 },
    { name: "Threads Post", limit: 500 },
    { name: "YouTube Title", limit: 100 },
    { name: "Instagram Caption", limit: 2200 },
    { name: "LinkedIn Post", limit: 3000 },
  ];
  return {
    characters,
    words,
    hashtags,
    mentions,
    platforms: specs.map((s) => ({
      ...s,
      remaining: s.limit - characters,
      fits: characters <= s.limit,
    })),
  };
}

export function splitThreadPosts(
  text: string,
  maxChars = 280,
  includeCounter = true
): Array<{ index: number; total: number; post: string }> {
  const clean = text.trim();
  if (!clean) throw new Error("Enter text to split into a thread.");
  const budget = Math.max(80, maxChars - (includeCounter ? 8 : 0));
  const words = clean.split(/\s+/);
  const rawChunks: string[] = [];
  let current = "";

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= budget) {
      current = candidate;
    } else {
      if (current) rawChunks.push(current);
      current = w.length > budget ? w.slice(0, budget) : w;
    }
  }
  if (current) rawChunks.push(current);

  const total = rawChunks.length;
  return rawChunks.map((chunk, i) => ({
    index: i + 1,
    total,
    post: includeCounter ? `${chunk} (${i + 1}/${total})` : chunk,
  }));
}

export function buildOfflineShareSnippets(opts: {
  pageUrl: string;
  text: string;
  emailSubject?: string;
}): Array<{ platform: string; href: string; htmlSnippet: string }> {
  const safeUrl = opts.pageUrl.trim() || `${HTTPS_PREFIX}example.com/post`;
  const text = encodeURIComponent(opts.text.trim() || "Check this out");
  const url = encodeURIComponent(safeUrl);
  const subj = encodeURIComponent(opts.emailSubject?.trim() || "Shared link");

  const targets = [
    { platform: "Email (mailto)", href: `mailto:?subject=${subj}&body=${text}%20${url}` },
    {
      platform: "LinkedIn Share",
      href: `${HTTPS_PREFIX}www.linkedin.com/sharing/share-offsite/?url=${url}`,
    },
    {
      platform: "X / Twitter Intent",
      href: `${HTTPS_PREFIX}x.com/intent/post?text=${text}&url=${url}`,
    },
    {
      platform: "Reddit Submit",
      href: `${HTTPS_PREFIX}www.reddit.com/submit?url=${url}&title=${subj}`,
    },
  ];

  return targets.map((t) => ({
    ...t,
    htmlSnippet: `<a href="${t.href}" target="_blank" rel="noopener noreferrer">Share on ${t.platform}</a>`,
  }));
}
