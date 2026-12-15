import { useEffect, useState } from "react";
import { removeBackgroundRgbaOffline } from "../../../core/engines/bgRemoveEngine";
import {
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
} from "../../../core/engines/imageEffectsEngine";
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
  BeforeAfterPreview,
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [bgMode, setBgMode] = useState<"transparent" | "solid">("transparent");
  const [bgColor, setBgColor] = useState("#FFFFFF");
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
  }, [file, bgMode, bgColor]);

  const handleRemove = async () => {
    if (!file) {
      setError("Please choose a photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const outRgba = await removeBackgroundRgbaOffline(
        decoded.rgba,
        decoded.width,
        decoded.height,
        bgMode === "solid" ? bgColor : undefined
      );
      const bytes = await encodeRgbaToImageBytes(outRgba, decoded.width, decoded.height, "png");
      setResult({
        beforeBytes: raw,
        bytes,
        filename: replaceExtension(file.name, "png", "-cutout"),
        width: decoded.width,
        height: decoded.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove background locally.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              title="Drop a person, product, or pet photo"
              subtitle="Uses bundled offline segmentation (~4.4 MB local model)"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="NEW BACKGROUND" />
          <SegmentedChoice<"transparent" | "solid">
            ariaLabel="Cutout backdrop"
            value={bgMode}
            onChange={setBgMode}
            options={[
              { value: "transparent", label: "Transparent PNG", hint: "Clear background" },
              { value: "solid", label: "Solid colour", hint: "Passport or studio fill" },
            ]}
          />
          {bgMode === "solid" && (
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]">
              Backdrop colour
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-12 rounded-lg"
              />
            </label>
          )}
        </div>

        <PrimaryButton onClick={() => void handleRemove()} loading={loading} disabled={!file}>
          {loading ? "Removing background locally…" : "Remove background"}
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Subject separated"
              detail={`${result.width} × ${result.height} PNG · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME.png)
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/jpeg"}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME.png}
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "remove-background",
  name: "Remove Background",
  category: "images",
  description:
    "Isolate people or products onto a transparent PNG or solid background completely offline.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["remove background", "cutout person", "transparent background ai", "bg remover"],
  guide: {
    whatItDoes:
      "Runs a compact bundled neural segmentation model (`u2netp`, Apache 2.0, ~4.4 MB packaged inside Benchshelf) locally on your CPU.",
    steps: [
      "Drop a portrait, product, or object photo.",
      "Keep Transparent PNG or pick a Solid colour backdrop.",
      "Click Remove background and save the cutout PNG.",
    ],
    tips: ["Photos with clear contrast between subject and background cut out most cleanly."],
    goodToKnow:
      "Because no cloud GPU runs remotely, very busy backgrounds or stray hair wisps may leave softer edges than desktop studio masks; bundled model adds ~4.4 MB to app size.",
  },
  component: View,
};

export default tool;
