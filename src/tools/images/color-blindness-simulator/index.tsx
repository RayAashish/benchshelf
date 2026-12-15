import { useEffect, useState } from "react";
import {
  applyPixelFilterToRgba,
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
  type ColorBlindnessType,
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

type Mode = "sheet" | ColorBlindnessType;

const MODE_OPTIONS: Array<{ value: Mode; label: string; hint: string }> = [
  { value: "sheet", label: "2×2 Compare Sheet", hint: "Normal + 3 types" },
  { value: "protanopia", label: "Protanopia", hint: "Red-weak" },
  { value: "deuteranopia", label: "Deuteranopia", hint: "Green-weak" },
  { value: "tritanopia", label: "Tritanopia", hint: "Blue-weak" },
];

export function buildColorBlindnessGrid(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): { rgba: Uint8ClampedArray; width: number; height: number } {
  const gap = 8;
  const outW = width * 2 + gap;
  const outH = height * 2 + gap;
  const out = new Uint8ClampedArray(outW * outH * 4);
  // Fill neutral border gap
  for (let i = 0; i < out.length; i += 4) {
    out[i] = 230;
    out[i + 1] = 228;
    out[i + 2] = 222;
    out[i + 3] = 255;
  }

  const quads: Array<{ buf: Uint8ClampedArray; ox: number; oy: number }> = [
    { buf: rgba, ox: 0, oy: 0 },
    {
      buf: applyPixelFilterToRgba(rgba, width, height, {
        kind: "color-blindness",
        simulation: "protanopia",
      }),
      ox: width + gap,
      oy: 0,
    },
    {
      buf: applyPixelFilterToRgba(rgba, width, height, {
        kind: "color-blindness",
        simulation: "deuteranopia",
      }),
      ox: 0,
      oy: height + gap,
    },
    {
      buf: applyPixelFilterToRgba(rgba, width, height, {
        kind: "color-blindness",
        simulation: "tritanopia",
      }),
      ox: width + gap,
      oy: height + gap,
    },
  ];

  for (const q of quads) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const s = (y * width + x) * 4;
        const d = ((q.oy + y) * outW + (q.ox + x)) * 4;
        out[d] = q.buf[s];
        out[d + 1] = q.buf[s + 1];
        out[d + 2] = q.buf[s + 2];
        out[d + 3] = q.buf[s + 3];
      }
    }
  }

  return { rgba: out, width: outW, height: outH };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [mode, setMode] = useState<Mode>("sheet");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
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
  }, [file, mode]);

  const handleRun = async () => {
    if (!file) {
      setError("Please choose an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(inputBytes, file.name);
      const outBuf =
        mode === "sheet"
          ? buildColorBlindnessGrid(decoded.rgba, decoded.width, decoded.height)
          : {
              rgba: applyPixelFilterToRgba(decoded.rgba, decoded.width, decoded.height, {
                kind: "color-blindness",
                simulation: mode,
              }),
              width: decoded.width,
              height: decoded.height,
            };
      const outBytes = await encodeRgbaToImageBytes(
        outBuf.rgba,
        outBuf.width,
        outBuf.height,
        "png"
      );
      setResult({
        beforeBytes: inputBytes,
        beforeMime: file.type || "image/png",
        bytes: outBytes,
        filename: replaceExtension(file.name, "png", mode === "sheet" ? "-cvd-sheet" : `-${mode}`),
        width: outBuf.width,
        height: outBuf.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not simulate image colours.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR DESIGN OR CHART" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a screenshot, chart, or photo"
              subtitle="Check colour contrast offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="SIMULATION VIEW" />
          <SegmentedChoice
            ariaLabel="Simulation mode"
            value={mode}
            onChange={setMode}
            options={MODE_OPTIONS}
          />
        </div>

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          Run simulation
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Simulation ready"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME.png)
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={result.beforeMime}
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
  id: "color-blindness-simulator",
  name: "Color Blindness Simulator",
  category: "images",
  description: "Preview charts, UI shots, and graphics side-by-side across colour vision types.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: [
    "color blindness",
    "accessibility",
    "wcag",
    "protanopia",
    "deuteranopia",
    "tritanopia",
    "cvd",
  ],
  guide: {
    whatItDoes:
      "Generates either a 2×2 comparison grid (Original, Protanopia, Deuteranopia, Tritanopia) or an individual simulated image.",
    steps: [
      "Drop a chart, UI mockup, poster, or illustration.",
      "Keep 2×2 Compare Sheet to inspect four views at once, or choose a single type.",
      "Click Run simulation and review or save the result.",
    ],
    tips: [
      "In the 2×2 grid: top-left is Original, top-right is Protanopia, bottom-left is Deuteranopia, bottom-right is Tritanopia.",
    ],
    goodToKnow:
      "Pair colour differences with labels, icons, or shapes when key elements disappear in the sheet.",
  },
  component: View,
};

export default tool;
