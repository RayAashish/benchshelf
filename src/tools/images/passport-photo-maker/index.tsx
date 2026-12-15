import { useEffect, useState } from "react";
import {
  convertPhysicalToPixels,
  createPassportPhoto,
  type PhysicalUnit,
} from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { PASSPORT_PRESETS, PASSPORT_REMINDER } from "../../../core/engines/passportPresets";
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

function PassportPhotoMakerView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [presetId, setPresetId] = useState<string>("us-2x2");
  const [widthVal, setWidthVal] = useState<number>(2);
  const [heightVal, setHeightVal] = useState<number>(2);
  const [unit, setUnit] = useState<PhysicalUnit>("in");
  const [dpi, setDpi] = useState<number>(300);
  const [zoom, setZoom] = useState<number>(1.0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [background, setBackground] = useState<string>("#FFFFFF");
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [limitKb, setLimitKb] = useState<number>(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    width: number;
    height: number;
    dpi: number;
    format: "jpg" | "png";
    filename: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    let url: string | null = null;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        url = URL.createObjectURL(new Blob([copy.buffer]));
        setPreviewUrl(url);
      } catch {
        setPreviewUrl(null);
      }
    })();
    return () => {
      if (url && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    const p = PASSPORT_PRESETS.find((item) => item.id === id);
    if (p) {
      setWidthVal(p.width);
      setHeightVal(p.height);
      setUnit(p.unit);
      setDpi(p.dpi);
      setBackground(p.suggestedBg);
    }
  };

  const activePreset = PASSPORT_PRESETS.find((p) => p.id === presetId);
  const widthPx = convertPhysicalToPixels(widthVal, unit, dpi);
  const heightPx = convertPhysicalToPixels(heightVal, unit, dpi);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, widthPx, heightPx, dpi, zoom, offsetX, offsetY, background, format, limitKb]);

  const handleGenerate = async () => {
    if (!file) {
      setError("Please choose a portrait photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await createPassportPhoto(inputBytes, file.name, {
        widthPx,
        heightPx,
        dpi,
        zoom,
        offsetXPercent: offsetX,
        offsetYPercent: offsetY,
        background,
        format,
        maxBytes: limitKb > 0 ? limitKb * 1024 : undefined,
      });
      setResult({
        beforeBytes: inputBytes,
        bytes: out.bytes,
        width: out.width,
        height: out.height,
        dpi: out.dpi,
        format,
        filename: replaceExtension(file.name, format, `-${presetId}`),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not create passport photo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text)]">
          {PASSPORT_REMINDER} {activePreset ? `(${activePreset.sourceNote})` : ""}
        </div>

        <div>
          <StepLabel step={1} label="YOUR PORTRAIT PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a portrait photo here"
              subtitle="Front-facing photo with even lighting"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-3">
          <StepLabel
            step={2}
            label="PRESET OR CUSTOM SIZE"
            rightSlot={
              <span className="text-xs font-semibold text-[var(--accent-tint-text)]">
                {widthPx} × {heightPx} px @ {dpi} DPI
              </span>
            }
          />
          <select
            aria-label="Passport preset"
            value={presetId}
            onChange={(e) => handleSelectPreset(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)]"
          >
            {PASSPORT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} — {p.summary}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label htmlFor="pp-w" className="mb-1 block text-xs text-[var(--muted)]">
                Width
              </label>
              <input
                id="pp-w"
                type="number"
                min={1}
                step={unit === "px" ? 1 : 0.1}
                value={widthVal}
                onChange={(e) => setWidthVal(Math.max(0.1, Number(e.target.value) || 1))}
                className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pp-h" className="mb-1 block text-xs text-[var(--muted)]">
                Height
              </label>
              <input
                id="pp-h"
                type="number"
                min={1}
                step={unit === "px" ? 1 : 0.1}
                value={heightVal}
                onChange={(e) => setHeightVal(Math.max(0.1, Number(e.target.value) || 1))}
                className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pp-unit" className="mb-1 block text-xs text-[var(--muted)]">
                Unit
              </label>
              <select
                id="pp-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as PhysicalUnit)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              >
                <option value="px">px</option>
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="in">in</option>
              </select>
            </div>
            <div>
              <label htmlFor="pp-dpi" className="mb-1 block text-xs text-[var(--muted)]">
                DPI
              </label>
              <input
                id="pp-dpi"
                type="number"
                min={72}
                max={1200}
                value={dpi}
                onChange={(e) => setDpi(Math.max(72, Number(e.target.value) || 300))}
                className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Face-guide framing overlay preview */}
        {previewUrl && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
              Face guide framing
            </div>
            <div className="mx-auto flex max-w-[260px] flex-col items-center">
              <div
                className="relative w-full overflow-hidden rounded-xl border border-[var(--border)]"
                style={{ aspectRatio: `${widthPx}/${heightPx}`, background }}
              >
                <img
                  src={previewUrl}
                  alt="Framing preview"
                  className="h-full w-full object-cover"
                  style={{
                    transform: `translate(${offsetX * 0.5}%, ${offsetY * 0.5}%) scale(${zoom})`,
                  }}
                />
                {/* Head oval + eye level guide */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <ellipse
                    cx="50"
                    cy="43"
                    rx="25"
                    ry="32"
                    fill="none"
                    stroke="#2F5BEA"
                    strokeWidth="1.4"
                    strokeDasharray="3 2"
                  />
                  <line
                    x1="20"
                    y1="42"
                    x2="80"
                    y2="42"
                    stroke="#2F5BEA"
                    strokeWidth="0.9"
                    strokeDasharray="2 2"
                  />
                </svg>
              </div>
              <div className="mt-3 grid w-full grid-cols-3 gap-2 text-xs">
                <label className="block">
                  Zoom ({zoom.toFixed(1)}×)
                  <input
                    type="range"
                    min={0.8}
                    max={2.2}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
                <label className="block">
                  Left/Right
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
                <label className="block">
                  Up/Down
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        <MoreOptions>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="pp-bg" className="text-sm font-medium text-[var(--text)]">
                Background fill colour
              </label>
              <input
                id="pp-bg"
                type="color"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="h-10 w-16 cursor-pointer rounded-lg border border-[var(--input-border)]"
              />
            </div>

            <SegmentedChoice<"jpg" | "png">
              ariaLabel="Output format"
              value={format}
              onChange={setFormat}
              options={[
                { value: "jpg", label: "JPG (Standard)" },
                { value: "png", label: "PNG" },
              ]}
            />

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="pp-kb" className="text-sm text-[var(--text)]">
                Optional file size limit (KB, 0 = no limit)
              </label>
              <input
                id="pp-kb"
                type="number"
                min={0}
                value={limitKb}
                onChange={(e) => setLimitKb(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-[40px] w-28 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleGenerate()} loading={loading} disabled={!file}>
          Make ID photo
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. ${result.width} × ${result.height} px @ ${result.dpi} DPI`}
              detail={formatBytes(result.bytes.byteLength)}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "passport-photo-maker",
  name: "Passport / ID photo maker",
  category: "images",
  description:
    "Crop and size a portrait photo for passport, visa, or ID applications with editable presets.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["passport", "visa", "id", "photo", "2x2", "35x45", "crop", "form", "application"],
  guide: {
    whatItDoes:
      "Frames your portrait inside an eye/head guide overlay and exports the exact size and DPI needed for ID or passport forms.",
    steps: [
      "Drop a front-facing portrait photo in step 1.",
      "Choose an editable preset (or Custom size) in step 2.",
      "Align your face with the oval and eye-line guide, then press Make ID photo and save.",
    ],
    tips: [
      "Always check the exact rules on your target application portal before uploading.",
      "You can pair this with Photo sheet maker to print multiple copies onto 4×6 or A4 paper.",
    ],
    goodToKnow:
      "Presets are compiled offline from published passport office guidelines and never fetch updates over the network.",
  },
  component: PassportPhotoMakerView,
};

export default tool;
