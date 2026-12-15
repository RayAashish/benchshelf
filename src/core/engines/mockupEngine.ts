import { parseHexRgb, hasCanvasSupport, encodeRgbaToImageBytes } from "./imageEffectsEngine";

export type MockupFrameKind = "macos" | "windows" | "browser" | "laptop" | "phone" | "studio";

export interface MockupRenderOptions {
  kind: MockupFrameKind;
  title?: string;
  url?: string;
  backgroundA?: string;
  backgroundB?: string;
  padding?: number;
  darkChrome?: boolean;
}

export function buildFramedMockupDimensions(
  imgW: number,
  imgH: number,
  kind: MockupFrameKind,
  padding = 64
): { canvasW: number; canvasH: number; titleBarH: number; screenX: number; screenY: number } {
  const pad = Math.max(16, Math.min(200, Math.round(padding)));
  const titleBarH = kind === "macos" || kind === "windows" ? 40 : kind === "browser" ? 54 : 0;
  const footerH = kind === "laptop" ? 36 : kind === "phone" ? 56 : 0;
  const headerPad = kind === "phone" ? 52 : 0;
  return {
    canvasW: imgW + pad * 2,
    canvasH: imgH + pad * 2 + titleBarH + headerPad + footerH,
    titleBarH: titleBarH + headerPad,
    screenX: pad,
    screenY: pad + titleBarH + headerPad,
  };
}

/** Composites an image inside clean desktop/browser/device/studio frames on HTML5 Canvas. */
export async function renderImageInMockup(
  imageBytes: Uint8Array,
  mime: string,
  options: MockupRenderOptions
): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  if (!hasCanvasSupport()) {
    throw new Error("Mockup framing requires the desktop app or a browser canvas.");
  }
  const copy = new Uint8Array(imageBytes.byteLength);
  copy.set(imageBytes);
  const url = URL.createObjectURL(new Blob([copy.buffer], { type: mime }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not load screenshot image."));
      el.src = url;
    });

    const dims = buildFramedMockupDimensions(
      img.naturalWidth,
      img.naturalHeight,
      options.kind,
      options.padding ?? 64
    );
    const canvas = document.createElement("canvas");
    canvas.width = dims.canvasW;
    canvas.height = dims.canvasH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    const grad = ctx.createLinearGradient(0, 0, dims.canvasW, dims.canvasH);
    grad.addColorStop(0, options.backgroundA ?? "#E8EEFF");
    grad.addColorStop(1, options.backgroundB ?? "#F7F6F3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, dims.canvasW, dims.canvasH);

    const frameX = dims.screenX;
    const frameY = dims.screenY - dims.titleBarH;
    const frameW = img.naturalWidth;
    const frameH = img.naturalHeight + dims.titleBarH;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = options.darkChrome ? "#1E1E1D" : "#FFFFFF";
    const radius = options.kind === "phone" ? 36 : 14;
    ctx.beginPath();
    ctx.roundRect(frameX, frameY, frameW, frameH, radius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(frameX, frameY, frameW, frameH, radius);
    ctx.clip();

    if (options.kind === "macos" || options.kind === "browser") {
      ctx.fillStyle = options.darkChrome ? "#2B2B29" : "#F3F2EE";
      ctx.fillRect(frameX, frameY, frameW, dims.titleBarH);
      const dotY = frameY + (options.kind === "browser" ? 20 : dims.titleBarH / 2);
      (["#FF5F56", "#FFBD2E", "#27C93F"] as const).forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(frameX + 20 + i * 20, dotY, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      if (options.kind === "browser") {
        ctx.fillStyle = options.darkChrome ? "#1F1F1D" : "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(frameX + 90, frameY + 11, Math.max(120, frameW - 120), 30, 8);
        ctx.fill();
        ctx.fillStyle = options.darkChrome ? "#A5A39B" : "#5F5E5A";
        ctx.font = "13px Inter, sans-serif";
        ctx.fillText(options.url ?? "localhost", frameX + 104, frameY + 30);
      } else if (options.title) {
        ctx.fillStyle = options.darkChrome ? "#F2F1ED" : "#1B1B1A";
        ctx.font = "600 13px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(options.title, frameX + frameW / 2, frameY + 24);
        ctx.textAlign = "left";
      }
    } else if (options.kind === "windows") {
      ctx.fillStyle = options.darkChrome ? "#2B2B29" : "#F0EFEA";
      ctx.fillRect(frameX, frameY, frameW, dims.titleBarH);
      ctx.fillStyle = options.darkChrome ? "#F2F1ED" : "#1B1B1A";
      ctx.font = "500 13px Inter, sans-serif";
      ctx.fillText(options.title ?? "Benchshelf Preview", frameX + 16, frameY + 24);
      ctx.fillText("—   □   ×", frameX + frameW - 84, frameY + 24);
    }

    ctx.drawImage(img, dims.screenX, dims.screenY);
    ctx.restore();

    if (options.kind === "laptop") {
      const baseW = Math.round(frameW * 1.12);
      const baseX = Math.max(8, dims.screenX - Math.round((baseW - frameW) / 2));
      const baseY = frameY + frameH;
      ctx.fillStyle = "#C7C5BE";
      ctx.beginPath();
      ctx.roundRect(baseX, baseY, baseW, 20, [2, 2, 12, 12]);
      ctx.fill();
    }

    const out = await encodeRgbaToImageBytes(
      ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      canvas.width,
      canvas.height,
      "png"
    );
    return { bytes: out, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Renders text / captions / meme top-bottom text / tiled watermarks over an image via Canvas. */
export async function renderTextOverlayOnImage(
  imageBytes: Uint8Array,
  mime: string,
  options: {
    mode: "caption" | "overlay" | "meme" | "watermark";
    topText?: string;
    bottomText?: string;
    text?: string;
    xPercent?: number;
    yPercent?: number;
    fontSizePx?: number;
    colorHex?: string;
    backgroundHex?: string;
    opacity?: number;
    tile?: boolean;
  }
): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  if (!hasCanvasSupport()) {
    throw new Error("Image text rendering requires the desktop app or a browser canvas.");
  }
  const copy = new Uint8Array(imageBytes.byteLength);
  copy.set(imageBytes);
  const url = URL.createObjectURL(new Blob([copy.buffer], { type: mime }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image."));
      el.src = url;
    });

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const fSize = Math.max(
      12,
      Math.min(180, Math.round(options.fontSizePx ?? Math.max(20, w / 16)))
    );
    const extraBottom = options.mode === "caption" ? Math.round(fSize * 2.2) : 0;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h + extraBottom;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.drawImage(img, 0, 0);

    if (options.mode === "caption") {
      ctx.fillStyle = options.backgroundHex ?? "#FFFFFF";
      ctx.fillRect(0, h, w, extraBottom);
      ctx.fillStyle = options.colorHex ?? "#1B1B1A";
      ctx.font = `600 ${fSize}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(options.text ?? "", w / 2, h + extraBottom / 2, w - 32);
    } else if (options.mode === "meme") {
      ctx.font = `800 ${fSize}px Impact, Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = Math.max(3, Math.round(fSize / 8));
      ctx.strokeStyle = "#000000";
      ctx.fillStyle = options.colorHex ?? "#FFFFFF";
      if (options.topText?.trim()) {
        const txt = options.topText.trim().toUpperCase();
        ctx.strokeText(txt, w / 2, fSize + 14, w - 24);
        ctx.fillText(txt, w / 2, fSize + 14, w - 24);
      }
      if (options.bottomText?.trim()) {
        const txt = options.bottomText.trim().toUpperCase();
        ctx.strokeText(txt, w / 2, h - 18, w - 24);
        ctx.fillText(txt, w / 2, h - 18, w - 24);
      }
    } else if (options.mode === "watermark") {
      const rgb = parseHexRgb(options.colorHex ?? "#FFFFFF");
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.max(0.08, Math.min(1, options.opacity ?? 0.35))})`;
      ctx.font = `600 ${fSize}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = options.text?.trim() || "Benchshelf";
      if (options.tile) {
        const stepX = Math.max(140, fSize * 6);
        const stepY = Math.max(100, fSize * 4);
        for (let y = stepY / 2; y < h; y += stepY) {
          for (let x = stepX / 2; x < w; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate((-24 * Math.PI) / 180);
            ctx.fillText(label, 0, 0);
            ctx.restore();
          }
        }
      } else {
        ctx.textAlign = "right";
        ctx.fillText(label, w - 24, h - 24);
      }
    } else {
      ctx.fillStyle = options.colorHex ?? "#FFFFFF";
      ctx.font = `700 ${fSize}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 8;
      const px = (w * (options.xPercent ?? 50)) / 100;
      const py = (h * (options.yPercent ?? 50)) / 100;
      ctx.fillText(options.text ?? "", px, py, w - 32);
    }

    const out = await encodeRgbaToImageBytes(
      ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      canvas.width,
      canvas.height,
      "png"
    );
    return { bytes: out, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Builds clean SVG string for Text/Letter favicons or geometric placeholders. */
export function buildTextFaviconSvg(options: {
  text: string;
  bgColor: string;
  fgColor: string;
  radiusPercent?: number;
}): string {
  const safeText = (options.text.trim() || "B").slice(0, 3).replace(/[<>&"]/g, "");
  const rx = Math.round((Math.max(0, Math.min(50, options.radiusPercent ?? 22)) / 100) * 512);
  const fSize = safeText.length >= 2 ? 230 : 290;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${rx}" fill="${options.bgColor}"/>
  <text x="256" y="256" dy="0.35em" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-weight="700" font-size="${fSize}" fill="${options.fgColor}">${safeText}</text>
</svg>`;
}

export function buildPlaceholderSvg(options: {
  width: number;
  height: number;
  bgColor: string;
  fgColor: string;
  label?: string;
}): string {
  const w = Math.max(16, Math.min(4096, Math.round(options.width)));
  const h = Math.max(16, Math.min(4096, Math.round(options.height)));
  const label = (options.label?.trim() || `${w} × ${h}`).replace(/[<>&"]/g, "");
  const fSize = Math.max(14, Math.min(72, Math.round(Math.min(w, h) / 7)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${options.bgColor}"/>
  <text x="${w / 2}" y="${h / 2}" dy="0.35em" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-weight="600" font-size="${fSize}" fill="${options.fgColor}">${label}</text>
</svg>`;
}
