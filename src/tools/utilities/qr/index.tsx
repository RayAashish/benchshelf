import { useEffect, useState } from "react";
import QRCode from "qrcode";
import DOMPurify from "dompurify";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { MoreOptions, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

export async function generateQrSvg(
  text: string,
  level: "L" | "M" | "Q" | "H" = "M"
): Promise<string> {
  if (!text.trim()) {
    throw new Error("Please enter text or a link to turn into a QR code.");
  }
  const svg = await QRCode.toString(text, {
    type: "svg",
    errorCorrectionLevel: level,
    margin: 2,
    width: 320,
    color: { dark: "#1B1B1A", light: "#FFFFFF" },
  });
  return DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true } });
}

export async function generateQrPngBytes(
  text: string,
  level: "L" | "M" | "Q" | "H" = "M"
): Promise<Uint8Array> {
  if (!text.trim()) {
    throw new Error("Please enter text or a link to turn into a QR code.");
  }
  const dataUrl = await QRCode.toDataURL(text, {
    errorCorrectionLevel: level,
    margin: 2,
    width: 640,
    color: { dark: "#1B1B1A", light: "#FFFFFF" },
  });
  const base64 = dataUrl.split(",")[1] ?? "";
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function QrGeneratorView() {
  const [text, setText] = useState("https://example.com");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!text.trim()) {
      setSvg(null);
      setError(null);
      return;
    }
    void (async () => {
      try {
        const rendered = await generateQrSvg(text, level);
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg(null);
          setError(err instanceof Error ? err.message : "Could not generate QR code.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text, level]);

  const handleSavePng = async () => {
    try {
      const pngBytes = await generateQrPngBytes(text, level);
      await saveOutputFile(pngBytes, "qr-code.png", "image/png");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export PNG.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="TEXT OR LINK"
            rightSlot={
              <button
                type="button"
                onClick={() => setText("WIFI:T:WPA;S:HomeWiFi;P:MyPassword123;;")}
                className="cursor-pointer rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
              >
                Try an example
              </button>
            }
          />
          <textarea
            aria-label="QR code content"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste a website link, phone number, or plain text..."
            className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)]"
          />
        </div>

        <MoreOptions label="Error correction">
          <SegmentedChoice<"L" | "M" | "Q" | "H">
            ariaLabel="QR error correction level"
            value={level}
            onChange={setLevel}
            options={[
              { value: "L", label: "Low (7%)" },
              { value: "M", label: "Medium (15%)" },
              { value: "Q", label: "Quartile (25%)" },
              { value: "H", label: "High (30%)" },
            ]}
          />
        </MoreOptions>

        {svg && (
          <div className="space-y-4">
            <div className="flex justify-center rounded-2xl border border-[var(--border)] bg-white p-6">
              <div
                aria-label="Generated QR code preview"
                className="h-56 w-56 [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>

            <ResultBar
              headline="QR code ready"
              detail="Generated offline — contains no tracking links"
              actionLabel="Save PNG"
              onAction={() => void handleSavePng()}
              secondaryActionLabel="Save SVG"
              onSecondaryAction={() => void saveOutputFile(svg, "qr-code.svg", "image/svg+xml")}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "qr",
  name: "QR Code Generator",
  category: "utilities",
  description: "Turn any link or piece of text into a clean QR code offline.",
  status: "ready",
  keywords: ["qr", "qrcode", "barcode", "link", "svg", "png"],
  guide: {
    whatItDoes:
      "Creates sharp printable QR codes locally for URLs, Wi-Fi details, or short text as PNG or SVG.",
    steps: [
      "Type a website URL, Wi-Fi string, or message (or press Try an example).",
      "Optionally adjust error correction level under More options.",
      "Download PNG or copy SVG.",
    ],
    tips: [
      "Higher error correction (Q or H) keeps QR codes scannable even if slightly scratched on printouts.",
    ],
    goodToKnow:
      "Unlike online QR generators, links and Wi-Fi passwords are never sent through any server or tracked.",
  },

  component: QrGeneratorView,
};

export default tool;
