import { useEffect, useState } from "react";
import {
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
  extractSignatureInkRgba,
} from "../../../core/engines/imageEffectsEngine";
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
  BeforeAfterPreview,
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
  const [threshold, setThreshold] = useState(175);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, threshold]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please select a signature photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const extracted = extractSignatureInkRgba(
        decoded.rgba,
        decoded.width,
        decoded.height,
        threshold
      );
      const outBytes = await encodeRgbaToImageBytes(
        extracted.rgba,
        extracted.width,
        extracted.height,
        "png"
      );
      setResult({
        beforeBytes: raw,
        bytes: outBytes,
        filename: replaceExtension(file.name, "png", "-signature"),
        width: extracted.width,
        height: extracted.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not extract signature ink.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR SIGNATURE PHOTO OR SCAN" />
          {!file ? (
            <DropZone
              compact
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              title="Drop a photo of ink on white paper"
              subtitle="Cleanly isolates dark strokes with zero upload"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PAPER CLEANUP THRESHOLD" />
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="sig-thresh-range" className="font-medium text-[var(--text)]">
              Ink sensitivity
            </label>
            <span className="font-mono text-[var(--muted)]">{threshold}</span>
          </div>
          <input
            id="sig-thresh-range"
            type="range"
            min={90}
            max={235}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-2 h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Extract transparent signature
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Signature extracted"
              detail={`${result.width} × ${result.height} transparent PNG · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() => void saveOutputFile(result.bytes, result.filename, "image/png")}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/png"}
              afterBytes={result.bytes}
              afterMime="image/png"
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "signature-extractor",
  name: "Signature Extractor",
  category: "images",
  description: "Lift handwritten ink off paper into a tightly cropped transparent PNG signature.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["signature extractor", "transparent signature", "cut signature", "sign paper png"],
  guide: {
    whatItDoes:
      "Removes light paper backgrounds, deepens dark pen strokes, and trims empty margins around your handwritten signature.",
    steps: [
      "Snap or scan your signature on clean white paper and drop it here.",
      "Lower or raise Ink sensitivity if shadows appear or thin ink fades.",
      "Click Extract transparent signature and save the PNG.",
    ],
    tips: ["Drop the saved PNG straight into PDF Sign to sign forms cleanly offline."],
    goodToKnow: "Paper shadows from dim lighting may stay visible unless cropped close first.",
  },
  component: View,
};

export default tool;
