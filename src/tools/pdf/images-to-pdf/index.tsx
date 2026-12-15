import { useEffect, useState } from "react";
import { detectImageFormat, processImage } from "../../../core/engines/imageEngine";
import { imagesToPdfBuffers } from "../../../core/engines/pdfEngine";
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
  MoreOptions,
  MultiFileList,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

const MARGIN_MAP = {
  none: 0,
  small: 10,
  wide: 20,
} as const;

function ImagesToPdfView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [pageSize, setPageSize] = useState<"fit" | "a4" | "letter">("a4");
  const [marginPreset, setMarginPreset] = useState<"none" | "small" | "wide">("small");
  const [limitEnabled, setLimitEnabled] = useState(false);
  const [limitKb, setLimitKb] = useState(500);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFiles((prev) => [...prev, next]);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files, pageSize, marginPreset, limitEnabled, limitKb]);

  const handleConvert = async () => {
    if (files.length === 0) {
      setError("Please add at least one image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const prepared = await Promise.all(
        files.map(async (f) => {
          const bytes = await readToolboxFileBytes(f);
          const fmt = detectImageFormat(bytes, f.name);
          if (fmt && fmt !== "jpg" && fmt !== "png") {
            const converted = await processImage(bytes, f.name, {
              operation: "convert",
              format: "png",
            });
            return { bytes: converted.bytes, name: f.name };
          }
          return { bytes, name: f.name };
        })
      );
      const out = await imagesToPdfBuffers(prepared, {
        pageSize,
        marginMm: MARGIN_MAP[marginPreset],
        maxBytes: limitEnabled ? Math.max(2, limitKb) * 1024 : undefined,
      });
      setResult(out);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not create PDF from those images.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGES" />
          {files.length === 0 ? (
            <DropZone
              compact
              multiple
              accept={tool.accepts}
              title="Drop photos or scans here"
              subtitle="Supports JPG, PNG, and WebP"
              buttonLabel="Choose images"
              onFilesSelected={(selected) => setFiles(selected)}
            />
          ) : (
            <MultiFileList
              files={files}
              onChange={setFiles}
              accept={tool.accepts}
              addLabel="Add another image"
            />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PAGE SIZE" />
          <SegmentedChoice<"fit" | "a4" | "letter">
            ariaLabel="PDF page size"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: "a4", label: "A4" },
              { value: "letter", label: "US Letter" },
              { value: "fit", label: "Fit image" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                Page margins
              </div>
              <SegmentedChoice<"none" | "small" | "wide">
                ariaLabel="Page margins"
                value={marginPreset}
                onChange={setMarginPreset}
                options={[
                  { value: "none", label: "None" },
                  { value: "small", label: "Small (10 mm)" },
                  { value: "wide", label: "Wide (20 mm)" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 text-sm font-medium text-[var(--text)]">
                <span>Keep PDF under a size limit</span>
                <input
                  type="checkbox"
                  checked={limitEnabled}
                  onChange={(e) => setLimitEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
              {limitEnabled && (
                <div className="flex items-center gap-2">
                  <label htmlFor="pdf-limit-kb" className="text-xs text-[var(--muted)]">
                    Maximum size (KB):
                  </label>
                  <input
                    id="pdf-limit-kb"
                    type="number"
                    min={10}
                    max={50000}
                    value={limitKb}
                    onChange={(e) => setLimitKb(Number(e.target.value) || 500)}
                    className="min-h-[40px] w-28 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                </div>
              )}
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton
          onClick={() => void handleConvert()}
          loading={loading}
          disabled={files.length === 0}
        >
          Create PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Created ${result.pageCount}-page PDF`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() =>
              void saveOutputFile(result.bytes, "images-combined.pdf", "application/pdf")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "images-to-pdf",
  name: "Images to PDF",
  category: "pdf",
  description: "Combine one or more photos into a neat multi-page PDF with A4 or Letter margins.",
  status: "ready",
  tier: "v1",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["images", "jpg", "png", "pdf", "combine", "photos", "scan", "a4", "letter", "kb"],
  guide: {
    whatItDoes:
      "Combines photos or document scans into a clean multi-page PDF sized for printing or form uploads.",
    steps: [
      "Drop or pick one or more JPG, PNG, or WebP photos.",
      "Choose A4, US Letter, or Fit image.",
      "Optionally adjust margins or set a maximum KB size under More options, then press Create PDF.",
    ],
    tips: [
      "Use A4 with Small margins for most school, visa, or government portals.",
      "Reorder pages or add extra images before pressing Create PDF.",
    ],
    goodToKnow: "Images stay on your computer and original files are never changed.",
  },
  component: ImagesToPdfView,
};

export default tool;
