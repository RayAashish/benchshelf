import { useEffect, useState } from "react";
import { buildPhotoSheet } from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { imagesToPdfBuffers } from "../../../core/engines/pdfEngine";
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

function PhotoSheetPrintView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [sheetPreset, setSheetPreset] = useState<"4x6" | "a4">("4x6");
  const [photoSizePreset, setPhotoSizePreset] = useState<"2x2" | "35x45" | "custom">("35x45");
  const [photoWidthMm, setPhotoWidthMm] = useState(35);
  const [photoHeightMm, setPhotoHeightMm] = useState(45);
  const [cutMarks, setCutMarks] = useState(true);
  const [outputFormat, setOutputFormat] = useState<"jpg" | "png" | "pdf">("jpg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    countPlaced: number;
    sheetWidth: number;
    sheetHeight: number;
    filename: string;
    mime: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  const handlePhotoPresetChange = (preset: "2x2" | "35x45" | "custom") => {
    setPhotoSizePreset(preset);
    if (preset === "2x2") {
      setPhotoWidthMm(50.8);
      setPhotoHeightMm(50.8);
    } else if (preset === "35x45") {
      setPhotoWidthMm(35);
      setPhotoHeightMm(45);
    }
  };

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, sheetPreset, photoWidthMm, photoHeightMm, cutMarks, outputFormat]);

  const handleBuild = async () => {
    if (!file) {
      setError("Please choose your cropped ID or passport photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const imageFormat = outputFormat === "png" ? "png" : "jpg";
      const sheet = await buildPhotoSheet(inputBytes, file.name, {
        sheetPreset,
        photoWidthMm,
        photoHeightMm,
        dpi: 300,
        spacingMm: 3,
        cutMarks,
        format: imageFormat,
      });

      if (outputFormat === "pdf") {
        const pdf = await imagesToPdfBuffers(
          [{ bytes: sheet.bytes, name: `sheet.${imageFormat}` }],
          { pageSize: sheetPreset === "a4" ? "a4" : "fit", marginMm: 0 }
        );
        setResult({
          bytes: pdf.bytes,
          countPlaced: sheet.countPlaced,
          sheetWidth: sheet.sheetWidth,
          sheetHeight: sheet.sheetHeight,
          filename: replaceExtension(file.name, "pdf", `-${sheetPreset}-sheet`),
          mime: "application/pdf",
        });
      } else {
        setResult({
          bytes: sheet.bytes,
          countPlaced: sheet.countPlaced,
          sheetWidth: sheet.sheetWidth,
          sheetHeight: sheet.sheetHeight,
          filename: replaceExtension(file.name, imageFormat, `-${sheetPreset}-sheet`),
          mime: FORMAT_TO_MIME[imageFormat],
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not build printable photo sheet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PASSPORT OR ID PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a passport photo here"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="PAPER & PHOTO SIZE" />
          <SegmentedChoice<"4x6" | "a4">
            ariaLabel="Print sheet size"
            value={sheetPreset}
            onChange={setSheetPreset}
            options={[
              { value: "4x6", label: "4×6 inch sheet", hint: "Standard photo print" },
              { value: "a4", label: "A4 sheet", hint: "Home / office printer" },
            ]}
          />

          <SegmentedChoice<"2x2" | "35x45" | "custom">
            ariaLabel="Single photo size"
            value={photoSizePreset}
            onChange={handlePhotoPresetChange}
            options={[
              { value: "35x45", label: "35 × 45 mm" },
              { value: "2x2", label: "2 × 2 in" },
              { value: "custom", label: "Custom mm" },
            ]}
          />

          {photoSizePreset === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sheet-pw" className="mb-1 block text-xs text-[var(--muted)]">
                  Photo width (mm)
                </label>
                <input
                  id="sheet-pw"
                  type="number"
                  min={10}
                  value={photoWidthMm}
                  onChange={(e) => setPhotoWidthMm(Math.max(10, Number(e.target.value) || 35))}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sheet-ph" className="mb-1 block text-xs text-[var(--muted)]">
                  Photo height (mm)
                </label>
                <input
                  id="sheet-ph"
                  type="number"
                  min={10}
                  value={photoHeightMm}
                  onChange={(e) => setPhotoHeightMm(Math.max(10, Number(e.target.value) || 45))}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 text-sm text-[var(--text)]">
              <span>Draw thin cut lines around each photo</span>
              <input
                type="checkbox"
                checked={cutMarks}
                onChange={(e) => setCutMarks(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <SegmentedChoice<"jpg" | "png" | "pdf">
              ariaLabel="Sheet output format"
              value={outputFormat}
              onChange={setOutputFormat}
              options={[
                { value: "jpg", label: "JPG (300 DPI)" },
                { value: "png", label: "PNG (300 DPI)" },
                { value: "pdf", label: "Printable PDF" },
              ]}
            />
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleBuild()} loading={loading} disabled={!file}>
          Make print sheet
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. ${result.countPlaced} photos arranged on ${sheetPreset.toUpperCase()} sheet`}
            detail={`${result.sheetWidth} × ${result.sheetHeight} px · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel="Save"
            onAction={() => void saveOutputFile(result.bytes, result.filename, result.mime)}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "photo-sheet-print",
  name: "Photo sheet maker",
  category: "images",
  description:
    "Tile multiple passport or ID photos onto a 4×6 inch or A4 sheet ready for printing.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["photo sheet", "passport", "4x6", "a4", "print", "grid", "copies", "cut marks"],
  guide: {
    whatItDoes:
      "Places as many copies of your passport/ID photo as cleanly fit onto a 4×6 photo print or A4 page at 300 DPI.",
    steps: [
      "Drop your cropped ID photo in step 1.",
      "Choose a 4×6 inch or A4 paper sheet and select the individual photo size.",
      "Press Make print sheet and save as JPG, PNG, or Printable PDF.",
    ],
    tips: [
      "Turn off 'Scale to fit' when printing and print at 100% actual size so millimeter sizes remain exact.",
      "Note: some passport offices (such as Canada paper applications) require commercial studio prints rather than home prints — check your form rules.",
    ],
    goodToKnow: "Builds a true 300 DPI layout with optional faint cut borders.",
  },
  component: PhotoSheetPrintView,
};

export default tool;
