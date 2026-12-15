import { useEffect, useState } from "react";
import { buildIcoFromPngBuffers } from "../../../core/engines/imageEffectsEngine";
import { processImage } from "../../../core/engines/imageEngine";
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
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export async function generateMultiSizeIco(
  bytes: Uint8Array,
  filename: string,
  preset: "classic" | "extended"
): Promise<Uint8Array> {
  const sizes = preset === "classic" ? [16, 32, 48] : [16, 24, 32, 48, 64, 128, 256];
  const entries: Array<{ pngBytes: Uint8Array; size: number }> = [];
  for (const size of sizes) {
    const out = await processImage(bytes, filename, {
      operation: "resize",
      width: size,
      height: size,
      keepAspect: false,
      format: "png",
    });
    entries.push({ pngBytes: out.bytes, size });
  }
  return buildIcoFromPngBuffers(entries);
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<"classic" | "extended">("classic");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; filename: string } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, preset]);

  const handleBuild = async () => {
    if (!file) {
      setError("Please pick a square logo or image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const bytes = await generateMultiSizeIco(raw, file.name, preset);
      setResult({ bytes, filename: replaceExtension(file.name, "ico") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build .ico file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR LOGO OR ICON" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a square image here"
              subtitle="Transparency stays crisp"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="SIZES INSIDE .ICO" />
          <SegmentedChoice<"classic" | "extended">
            ariaLabel="ICO icon sizes"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "classic", label: "Standard (16, 32, 48px)", hint: "Best for favicons" },
              { value: "extended", label: "Desktop pack (up to 256px)", hint: "Windows apps" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleBuild()} loading={loading} disabled={!file}>
          Build ICO file
        </PrimaryButton>

        {result && (
          <ResultBar
            headline="Multi-size ICO ready"
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save .ico"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "image/x-icon")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-to-ico",
  name: "Image to ICO",
  category: "images",
  description: "Package PNG, JPG, or WebP logos into a multi-resolution Windows `.ico` file.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["image to ico", "png to ico", "favicon ico", "windows icon"],
  guide: {
    whatItDoes:
      "Resizes your graphic into standard icon dimensions (16–48px or up to 256px) and packs them into one `.ico` file.",
    steps: [
      "Drop a square PNG or JPG graphic.",
      "Pick Standard for web favicons or Desktop pack for higher-DPI Windows shortcuts.",
      "Click Build ICO file and save `favicon.ico`.",
    ],
    tips: ["Start with a 512×512 PNG so tiny 16×16 and large 256×256 frames stay sharp."],
    goodToKnow:
      "Non-square inputs stretch slightly into squares; crop square first if proportions matter.",
  },
  component: View,
};

export default tool;
