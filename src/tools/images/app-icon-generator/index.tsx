import { useEffect, useState } from "react";
import { processImage } from "../../../core/engines/imageEngine";
import { createZipArchive } from "../../../core/engines/zipEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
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
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export const APP_ICON_SETS = {
  all: [16, 32, 48, 64, 128, 180, 192, 256, 512, 1024],
  apple: [16, 32, 64, 128, 180, 256, 512, 1024],
  android: [48, 72, 96, 144, 192, 512],
} as const;

export async function generateAppIconBundleZip(
  bytes: Uint8Array,
  filename: string,
  target: keyof typeof APP_ICON_SETS
): Promise<{ zipBytes: Uint8Array; iconCount: number }> {
  const sizes = APP_ICON_SETS[target];
  const files: Array<{ name: string; bytes: Uint8Array }> = [];
  for (const s of sizes) {
    const out = await processImage(bytes, filename, {
      operation: "resize",
      width: s,
      height: s,
      keepAspect: false,
      format: "png",
    });
    files.push({ name: `icons/icon-${s}x${s}.png`, bytes: out.bytes });
  }
  const manifest = {
    name: "App Icons",
    icons: sizes.map((s) => ({
      src: `icons/icon-${s}x${s}.png`,
      sizes: `${s}x${s}`,
      type: "image/png",
    })),
  };
  files.push({
    name: "manifest-icons.json",
    bytes: new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
  });
  const zipBytes = await createZipArchive(files, "balanced");
  return { zipBytes, iconCount: sizes.length };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [target, setTarget] = useState<keyof typeof APP_ICON_SETS>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ zipBytes: Uint8Array; iconCount: number } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, target]);

  const handleGenerate = async () => {
    if (!file) {
      setError("Please select a high-resolution square icon first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await generateAppIconBundleZip(raw, file.name, target);
      setResult(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build app icon bundle.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR MASTER ICON (1024×1024 RECOMMENDED)" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a square master icon"
              subtitle="Exported locally into standard PNG icon sizes"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PLATFORM SIZES" />
          <SegmentedChoice<keyof typeof APP_ICON_SETS>
            ariaLabel="Platform icon set"
            value={target}
            onChange={setTarget}
            options={[
              { value: "all", label: "All platforms", hint: "10 sizes" },
              { value: "apple", label: "iOS & macOS", hint: "8 sizes" },
              { value: "android", label: "Android", hint: "6 sizes" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleGenerate()} loading={loading} disabled={!file}>
          Generate icon pack ZIP
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`${result.iconCount} icons bundled`}
            detail={`${formatBytes(result.zipBytes.byteLength)} ZIP`}
            actionLabel="Save ZIP"
            onAction={() =>
              void saveOutputFile(result.zipBytes, "app-icons.zip", "application/zip")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "app-icon-generator",
  name: "App Icon Generator",
  category: "images",
  description: "Export a full iOS, macOS, and Android square PNG icon pack in a ZIP archive.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["app icon", "ios icon", "macos icon", "android icon", "launcher icon"],
  guide: {
    whatItDoes:
      "Generates clean square PNG exports across Apple and Android launcher icon resolutions, plus a ready-to-paste `manifest-icons.json`.",
    steps: [
      "Drop a square icon (1024×1024 PNG works best).",
      "Choose All platforms, iOS & macOS, or Android.",
      "Click Generate icon pack ZIP and save.",
    ],
    tips: ["Include padding inside your artwork if iOS/macOS rounded masks will clip the corners."],
    goodToKnow:
      "Each size is resized locally using Lanczos resampling in Rust or high-quality Canvas smoothing.",
  },
  component: View,
};

export default tool;
