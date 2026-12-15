import { useEffect, useState } from "react";
import { convertSvgBytesToImage } from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160">
  <rect width="320" height="160" rx="24" fill="#2F5BEA"/>
  <circle cx="96" cy="80" r="36" fill="#FFFFFF" fill-opacity="0.92"/>
  <rect x="154" y="54" width="110" height="18" rx="9" fill="#FFFFFF"/>
  <rect x="154" y="86" width="76" height="14" rx="7" fill="#DCE4FF"/>
</svg>`;

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [svgText, setSvgText] = useState("");
  const [width, setWidth] = useState("1024");
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [background, setBackground] = useState("#FFFFFF");
  const [transparentBg, setTransparentBg] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
    format: "png" | "jpg";
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) return;
    let active = true;
    void (async () => {
      try {
        const raw = await readToolboxFileBytes(file);
        if (active) setSvgText(new TextDecoder().decode(raw));
      } catch {
        // handled on convert
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [svgText, width, format, background, transparentBg]);

  const handleConvert = async () => {
    const source = svgText.trim();
    if (!source) {
      setError("Please drop an SVG file or paste SVG code first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const targetW = Math.max(16, Math.min(8192, Number(width) || 1024));
      const out = await convertSvgBytesToImage(source, {
        width: targetW,
        format,
        background: format === "jpg" || !transparentBg ? background : undefined,
      });
      const base = file ? replaceExtension(file.name, out.format) : `vector.${out.format}`;
      setResult({ ...out, filename: base });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render that SVG.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <StepLabel step={1} label="YOUR SVG FILE OR CODE" />
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setSvgText(SAMPLE_SVG);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)]"
            >
              Try an example
            </button>
          </div>
          {!file ? (
            <DropZone
              compact
              accept={[".svg"]}
              title="Drop an SVG file here"
              subtitle="Or paste SVG markup below"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".svg"]} onReplace={setFile} />
          )}
          <textarea
            aria-label="SVG markup"
            rows={5}
            value={svgText}
            onChange={(e) => setSvgText(e.target.value)}
            placeholder="<svg ...>...</svg>"
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
          />
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="OUTPUT SIZE AND FORMAT" />
          <SegmentedChoice<"png" | "jpg">
            ariaLabel="Output image format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "png", label: "PNG (crisp, transparent)" },
              { value: "jpg", label: "JPG (smaller)" },
            ]}
          />
          <label className="block text-xs font-medium text-[var(--text)]">
            Output width (px)
            <input
              type="number"
              min={16}
              max={8192}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </label>
        </div>

        <MoreOptions>
          <div className="space-y-3">
            {format === "png" && (
              <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => setTransparentBg(e.target.checked)}
                />
                Keep transparent background
              </label>
            )}
            {(format === "jpg" || !transparentBg) && (
              <label className="flex items-center justify-between text-sm text-[var(--text)]">
                Background colour
                <input
                  type="color"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  className="h-9 w-12 rounded-lg border border-[var(--input-border)]"
                />
              </label>
            )}
          </div>
        </MoreOptions>

        <PrimaryButton
          onClick={() => void handleConvert()}
          loading={loading}
          disabled={!svgText.trim()}
        >
          Render {format.toUpperCase()}
        </PrimaryButton>

        {result && (
          <ResultBar
            headline="Rendered SVG"
            detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel="Save"
            onAction={() =>
              void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "svg-to-png",
  name: "SVG to PNG",
  category: "images",
  description: "Render vector SVG files or SVG code cleanly into sharp PNG or JPG images.",
  status: "ready",
  accepts: [".svg"],
  keywords: ["svg to png", "rasterize svg", "vector to png", "svg to jpg"],
  guide: {
    whatItDoes:
      "Renders scalable SVG artwork offline at any pixel resolution using Rust's resvg engine or built-in vector rendering.",
    steps: [
      "Drop an `.svg` file or click Try an example to test right away.",
      "Pick PNG or JPG and enter your desired pixel width.",
      "Click Render PNG and save your bitmap output.",
    ],
    tips: [
      "Enter 2048px or 4096px width when turning small vector logos into high-resolution print assets.",
    ],
    goodToKnow:
      "Remote image links inside SVG files cannot load because runtime network requests are blocked for privacy.",
  },
  component: View,
};

export default tool;
