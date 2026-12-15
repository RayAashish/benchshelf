import { useEffect, useState } from "react";
import { decodeImageBytesToRgba, rgbaToAsciiArt } from "../../../core/engines/imageEffectsEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [cols, setCols] = useState(72);
  const [invert, setInvert] = useState(false);
  const [ascii, setAscii] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setAscii("");
    setError(null);
  }, [file, cols, invert]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      setAscii(rgbaToAsciiArt(decoded.rgba, decoded.width, decoded.height, cols, invert));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate ASCII art.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGE" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a high-contrast image"
              subtitle="Converted to characters locally"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-3">
          <StepLabel step={2} label="WIDTH AND TONE" />
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="ascii-cols-range" className="font-medium text-[var(--text)]">
              Width in characters
            </label>
            <span className="font-mono text-[var(--muted)]">{cols} columns</span>
          </div>
          <input
            id="ascii-cols-range"
            type="range"
            min={24}
            max={140}
            step={4}
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            className="h-2 w-full accent-[var(--accent)]"
          />
          <label className="flex items-center gap-2 text-sm text-[var(--text)]">
            <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} />
            Invert brightness (better for dark backgrounds)
          </label>
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert to ASCII
        </PrimaryButton>

        {ascii && (
          <div className="space-y-3">
            <ResultBar
              headline="ASCII art ready"
              detail={`${ascii.split("\n").length} lines`}
              actionLabel="Save .txt"
              onAction={() =>
                void saveOutputFile(new TextEncoder().encode(ascii), "ascii-art.txt", "text/plain")
              }
            />
            <pre className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[10px] leading-[1.05] text-[var(--text)]">
              {ascii}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-to-ascii",
  name: "Image To ASCII",
  category: "images",
  description: "Turn portraits, logos, and icons into crisp fixed-width ASCII text art.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["image to ascii", "ascii art", "text art", "monospace drawing"],
  guide: {
    whatItDoes:
      "Samples pixel brightness across rows and maps shading to a clean 10-character monospace ramp.",
    steps: [
      "Choose a clear logo, portrait, or silhouette.",
      "Set column width and invert option if pasting into dark terminals.",
      "Click Convert to ASCII and save as `.txt`.",
    ],
    tips: ["Use 60-80 columns for readable email, markdown, or terminal banners."],
    goodToKnow: "Monospace font alignment ensures aspect proportions stay balanced.",
  },
  component: View,
};

export default tool;
