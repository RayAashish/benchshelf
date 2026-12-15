import { useEffect, useState } from "react";
import { processImageWithFilter } from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME, type ImageFormat } from "../../../core/engines/imageEngine";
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
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export type FilterPresetId = "warm" | "cool" | "vivid" | "vintage" | "moody";

export const FILTER_PRESETS: Record<
  FilterPresetId,
  {
    label: string;
    hint: string;
    brightness: number;
    contrast: number;
    saturation: number;
    warmth: number;
    vignette: number;
  }
> = {
  warm: {
    label: "Warm Sun",
    hint: "Golden daylight",
    brightness: 6,
    contrast: 1.08,
    saturation: 1.18,
    warmth: 24,
    vignette: 0.15,
  },
  cool: {
    label: "Cool Crisp",
    hint: "Clean blue clarity",
    brightness: 4,
    contrast: 1.15,
    saturation: 0.95,
    warmth: -22,
    vignette: 0.1,
  },
  vivid: {
    label: "Vivid Pop",
    hint: "Bright & punchy",
    brightness: 5,
    contrast: 1.22,
    saturation: 1.45,
    warmth: 4,
    vignette: 0.2,
  },
  vintage: {
    label: "Soft Film",
    hint: "Muted nostalgia",
    brightness: 8,
    contrast: 0.92,
    saturation: 0.72,
    warmth: 18,
    vignette: 0.42,
  },
  moody: {
    label: "Moody Mono",
    hint: "Deep mono tone",
    brightness: -8,
    contrast: 1.32,
    saturation: 0.12,
    warmth: 0,
    vignette: 0.55,
  },
};

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<FilterPresetId>("warm");
  const [brightness, setBrightness] = useState(FILTER_PRESETS.warm.brightness);
  const [contrast, setContrast] = useState(FILTER_PRESETS.warm.contrast);
  const [saturation, setSaturation] = useState(FILTER_PRESETS.warm.saturation);
  const [warmth, setWarmth] = useState(FILTER_PRESETS.warm.warmth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    bytes: Uint8Array;
    filename: string;
    format: ImageFormat;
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
  }, [file, preset, brightness, contrast, saturation, warmth]);

  const applyPreset = (id: FilterPresetId) => {
    setPreset(id);
    const p = FILTER_PRESETS[id];
    setBrightness(p.brightness);
    setContrast(p.contrast);
    setSaturation(p.saturation);
    setWarmth(p.warmth);
  };

  const handleApply = async () => {
    if (!file) {
      setError("Please choose a photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await processImageWithFilter(inputBytes, file.name, {
        kind: "multi",
        brightness,
        contrast,
        saturation,
        warmth,
        vignette: FILTER_PRESETS[preset].vignette,
      });
      setResult({
        beforeBytes: inputBytes,
        beforeMime: file.type || "image/jpeg",
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, `-${preset}`),
        format: out.format,
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not filter image.");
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
              title="Drop a photo here"
              subtitle="Everything edits offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="CHOOSE A FILTER" />
          <SegmentedChoice
            ariaLabel="Filter preset"
            value={preset}
            onChange={applyPreset}
            options={Object.entries(FILTER_PRESETS).map(([value, item]) => ({
              value: value as FilterPresetId,
              label: item.label,
              hint: item.hint,
            }))}
          />
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <label className="block text-xs font-medium text-[var(--text)]">
              Brightness ({brightness})
              <input
                type="range"
                min={-60}
                max={60}
                step={2}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="block text-xs font-medium text-[var(--text)]">
              Contrast ({contrast.toFixed(2)})
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.05}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="block text-xs font-medium text-[var(--text)]">
              Saturation ({saturation.toFixed(2)})
              <input
                type="range"
                min={0}
                max={2.2}
                step={0.05}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="block text-xs font-medium text-[var(--text)]">
              Warmth ({warmth})
              <input
                type="range"
                min={-50}
                max={50}
                step={2}
                value={warmth}
                onChange={(e) => setWarmth(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Apply filter
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Filter applied"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={result.beforeMime}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-filters",
  name: "Image Filters",
  category: "images",
  description: "Apply warm, cool, vivid, or vintage film filters with optional slider tweaks.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["filters", "instagram filter", "preset", "warm", "vintage", "photo mood"],
  guide: {
    whatItDoes:
      "Enhances photos in one click using tuned colour presets that you can refine under More options.",
    steps: [
      "Drop a photo from your computer.",
      "Pick a colour preset like Warm Sun, Cool Crisp, or Soft Film.",
      "Optionally tweak sliders inside More options, click Apply filter, and save.",
    ],
    tips: ["Use before/after comparison at the bottom to double-check skin tones and highlights."],
    goodToKnow: "Presets run purely in local pixel buffers without modifying the source photo.",
  },
  component: View,
};

export default tool;
