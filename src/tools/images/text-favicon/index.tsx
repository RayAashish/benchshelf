import { useState } from "react";
import { convertSvgBytesToImage } from "../../../core/engines/imageEffectsEngine";
import { buildTextFaviconSvg } from "../../../core/engines/mockupEngine";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const [text, setText] = useState("B");
  const [bgColor, setBgColor] = useState("#2F5BEA");
  const [fgColor, setFgColor] = useState("#FFFFFF");
  const [shape, setShape] = useState<"22" | "50" | "0">("22");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pngBytes, setPngBytes] = useState<Uint8Array | null>(null);

  const svg = buildTextFaviconSvg({
    text,
    bgColor,
    fgColor,
    radiusPercent: Number(shape),
  });

  const handleRenderPng = async () => {
    setLoading(true);
    setError(null);
    try {
      const rendered = await convertSvgBytesToImage(svg, {
        width: 512,
        height: 512,
        format: "png",
      });
      setPngBytes(rendered.bytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render PNG favicon.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <StepLabel step={1} label="LETTERS OR EMOJI" />
            <button
              type="button"
              onClick={() => {
                setText("BS");
                setBgColor("#2F5BEA");
                setFgColor("#FFFFFF");
                setShape("22");
                setPngBytes(null);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)]"
            >
              Try an example
            </button>
          </div>
          <input
            type="text"
            aria-label="Favicon text or emoji"
            maxLength={3}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setPngBytes(null);
            }}
            className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-4 text-lg font-semibold text-[var(--text)]"
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
              Background
              <input
                type="color"
                value={bgColor}
                onChange={(e) => {
                  setBgColor(e.target.value);
                  setPngBytes(null);
                }}
                className="h-9 w-12 rounded-lg"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
              Letter colour
              <input
                type="color"
                value={fgColor}
                onChange={(e) => {
                  setFgColor(e.target.value);
                  setPngBytes(null);
                }}
                className="h-9 w-12 rounded-lg"
              />
            </label>
          </div>
        </div>

        <div>
          <StepLabel step={2} label="ICON SHAPE" />
          <SegmentedChoice<"22" | "50" | "0">
            ariaLabel="Favicon shape"
            value={shape}
            onChange={(val) => {
              setShape(val);
              setPngBytes(null);
            }}
            options={[
              { value: "22", label: "Rounded square" },
              { value: "50", label: "Circle" },
              { value: "0", label: "Sharp square" },
            ]}
          />
        </div>

        <div className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="h-24 w-24 overflow-hidden" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              void saveOutputFile(new TextEncoder().encode(svg), "favicon.svg", "image/svg+xml")
            }
            className="h-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)]"
          >
            Save SVG
          </button>
          <PrimaryButton onClick={() => void handleRenderPng()} loading={loading}>
            Export 512px PNG
          </PrimaryButton>
        </div>

        {pngBytes && (
          <ResultBar
            headline="512 × 512 PNG ready"
            detail={`${pngBytes.byteLength} bytes`}
            actionLabel="Save PNG"
            onAction={() => void saveOutputFile(pngBytes, "favicon-512.png", "image/png")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "text-favicon",
  name: "Letter / Emoji Favicon",
  category: "images",
  description: "Design clean monogram or emoji favicons in SVG and 512px PNG locally.",
  status: "ready",
  keywords: ["text favicon", "letter icon", "emoji favicon", "svg favicon", "monogram icon"],
  guide: {
    whatItDoes:
      "Generates a clean scalable monogram or emoji favicon with rounded, circular, or square corners.",
    steps: [
      "Enter 1 to 3 characters or an emoji and pick background and foreground colours.",
      "Select Rounded square, Circle, or Sharp square.",
      "Save the lightweight `.svg` directly or click Export 512px PNG.",
    ],
    tips: ["SVG favicons stay sharp at every browser zoom level and take less than 1 KB."],
    goodToKnow:
      "Drop the saved SVG into Favicon Generator if you need a full multi-size ICO + manifest pack.",
  },
  component: View,
};

export default tool;
