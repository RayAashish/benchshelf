import { useEffect, useId, useState } from "react";
import { computePosterTiles, suggestToolsForFile } from "../engines/extraToolsEngine";
import { encodeRgbaToImageBytes } from "../engines/imageEffectsEngine";
import { processMediaFile } from "../engines/mediaEngine";
import {
  createSampleFillableFormPdf,
  fillPdfFormFields,
  inspectPdfFormFields,
  type PdfFormFieldDescriptor,
} from "../engines/pdfFormEngine";
import { createZipArchive } from "../engines/zipEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export type ExtraInteractiveKind =
  "smart-file-converter" | "pdf-form-filler" | "media-metadata-editor" | "image-tiling-poster";

export function ExtraInteractiveView({
  toolId,
  title,
  description,
}: {
  toolId: ExtraInteractiveKind;
  title: string;
  description: string;
}) {
  const { pendingFile, consumePendingFile, setPendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const uid = useId();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Smart router
  const [routeReport, setRouteReport] = useState<ReturnType<typeof suggestToolsForFile> | null>(
    null
  );

  // PDF Form Filler
  const [formFields, setFormFields] = useState<PdfFormFieldDescriptor[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});
  const [flattenForm, setFlattenForm] = useState(false);

  // Media metadata editor
  const [metaTitle, setMetaTitle] = useState("My Local Recording");
  const [metaArtist, setMetaArtist] = useState("");
  const [metaAlbum, setMetaAlbum] = useState("");
  const [metaComment, setMetaComment] = useState("");
  const [stripMeta, setStripMeta] = useState(false);

  // Poster tiler
  const [posterGrid, setPosterGrid] = useState("2x2");

  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [outName, setOutName] = useState("output.bin");
  const [outMime, setOutMime] = useState("application/octet-stream");
  const [outSummary, setOutSummary] = useState("");

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setOutBytes(null);
    setRouteReport(null);
    setFormFields([]);
  }, [toolId]);

  const handleFileChosen = async (picked: ToolboxFile) => {
    setFile(picked);
    setError(null);
    setOutBytes(null);
    try {
      const bytes = await readToolboxFileBytes(picked);
      if (toolId === "smart-file-converter") {
        setRouteReport(suggestToolsForFile(bytes, picked.name));
      } else if (toolId === "pdf-form-filler") {
        const fields = await inspectPdfFormFields(bytes);
        setFormFields(fields);
        setFormValues(Object.fromEntries(fields.map((f) => [f.name, f.value])));
        if (fields.length === 0) {
          setError("This PDF does not contain fillable AcroForm fields.");
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read that file.");
    }
  };

  if (toolId === "smart-file-converter") {
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel step={1} label="DROP ANY FILE TO SEE NEXT STEPS" />
          {file ? (
            <FileCard file={file} onReplace={(f) => void handleFileChosen(f)} />
          ) : (
            <DropZone
              multiple={false}
              accept={[]}
              onFilesSelected={(l) => l[0] && void handleFileChosen(l[0])}
            />
          )}
          {routeReport && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="text-xs text-[var(--muted)]">Detected file type</div>
                <div className="mt-0.5 text-base font-bold text-[var(--text)]">
                  {routeReport.signature.detectedType} (.{routeReport.signature.extension})
                </div>
              </div>
              <StepLabel step={2} label="SUGGESTED ACTIONS" />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {routeReport.recommended.map((rec) => (
                  <button
                    key={rec.toolId}
                    type="button"
                    onClick={() => {
                      if (file) setPendingFile(file);
                      window.location.hash = `#/tool/${rec.toolId}`;
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left hover:border-[var(--accent)]"
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">{rec.label} →</div>
                    <div className="mt-0.5 text-xs text-[var(--muted)]">{rec.reason}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  if (toolId === "pdf-form-filler") {
    const loadSample = async () => {
      const sampleBytes = await createSampleFillableFormPdf();
      await handleFileChosen({
        name: "sample-form.pdf",
        size: sampleBytes.byteLength,
        type: "application/pdf",
        bytes: sampleBytes,
      });
    };

    const handleSaveFilled = async () => {
      if (!file) return;
      setBusy(true);
      setError(null);
      try {
        const raw = await readToolboxFileBytes(file);
        const res = await fillPdfFormFields(raw, formValues, flattenForm);
        setOutBytes(res.bytes);
        setOutName(file.name.replace(/\.pdf$/i, "") + "-filled.pdf");
        setOutMime("application/pdf");
        setOutSummary(`Updated ${res.filledCount} field(s) (${formatBytes(res.bytes.byteLength)})`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not fill PDF fields.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel
            step={1}
            label="YOUR FILLABLE PDF"
            rightSlot={
              <button
                type="button"
                onClick={() => void loadSample()}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--accent-tint-text)] hover:bg-[var(--accent-tint)]"
              >
                Try a sample form
              </button>
            }
          />
          {file ? (
            <FileCard file={file} accept={[".pdf"]} onReplace={(f) => void handleFileChosen(f)} />
          ) : (
            <DropZone
              multiple={false}
              accept={[".pdf"]}
              onFilesSelected={(l) => l[0] && void handleFileChosen(l[0])}
            />
          )}

          {formFields.length > 0 && (
            <div className="space-y-3">
              <StepLabel step={2} label={`FORM FIELDS (${formFields.length})`} />
              {formFields.map((f) =>
                f.kind === "checkbox" ? (
                  <label
                    key={f.name}
                    className="flex items-center gap-2.5 text-sm text-[var(--text)]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(formValues[f.name])}
                      onChange={(e) => setFormValues((v) => ({ ...v, [f.name]: e.target.checked }))}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>{f.name}</span>
                  </label>
                ) : (
                  <div key={f.name}>
                    <label
                      htmlFor={`${uid}-${f.name}`}
                      className="block text-xs font-medium text-[var(--muted)]"
                    >
                      {f.name}
                    </label>
                    <input
                      id={`${uid}-${f.name}`}
                      type="text"
                      value={String(formValues[f.name] ?? "")}
                      onChange={(e) => setFormValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    />
                  </div>
                )
              )}
              <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={flattenForm}
                  onChange={(e) => setFlattenForm(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Flatten fields so answers cannot be edited later</span>
              </label>
              <PrimaryButton onClick={() => void handleSaveFilled()} disabled={busy}>
                {busy ? "Filling PDF…" : "Apply and prepare PDF"}
              </PrimaryButton>
            </div>
          )}

          {outBytes && (
            <ResultBar
              headline={outSummary}
              actionLabel="Save PDF"
              onAction={() => saveOutputFile(outBytes, outName, outMime)}
            />
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Your PDF form stays on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  if (toolId === "media-metadata-editor") {
    const handleApplyMeta = async () => {
      if (!file) {
        setError("Choose an audio or video file first.");
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const entries: Array<[string, string]> = [
          ["title", metaTitle],
          ["artist", metaArtist],
          ["album", metaAlbum],
          ["comment", metaComment],
        ].filter(([, v]) => v.trim().length > 0) as Array<[string, string]>;
        const res = await processMediaFile({
          file,
          operation: "edit-metadata",
          metadataEntries: entries,
          stripMetadata: stripMeta,
          suggestedName: file.name.replace(/(\.[^.]+)$/, "-tagged$1"),
        });
        if (res.bytes) {
          setOutBytes(res.bytes);
          setOutName(res.suggestedName);
          setOutMime(file.type || "application/octet-stream");
        }
        setOutSummary(
          res.outputPath
            ? `Saved updated media (${formatBytes(res.outputSize)})`
            : `Updated metadata tags (${formatBytes(res.outputSize)})`
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not update media metadata.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel step={1} label="YOUR AUDIO OR VIDEO FILE" />
          {file ? (
            <FileCard
              file={file}
              onReplace={setFile}
              accept={[".mp3", ".mp4", ".m4a", ".mov", ".wav", ".mkv"]}
            />
          ) : (
            <DropZone
              multiple={false}
              accept={[".mp3", ".mp4", ".m4a", ".mov", ".wav", ".mkv"]}
              onFilesSelected={(l) => l[0] && setFile(l[0])}
            />
          )}
          <StepLabel step={2} label="TAGS (OPTIONAL)" />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[var(--muted)]">
              <span>Title</span>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Artist</span>
              <input
                type="text"
                value={metaArtist}
                onChange={(e) => setMetaArtist(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Album</span>
              <input
                type="text"
                value={metaAlbum}
                onChange={(e) => setMetaAlbum(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Comment</span>
              <input
                type="text"
                value={metaComment}
                onChange={(e) => setMetaComment(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={stripMeta}
              onChange={(e) => setStripMeta(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Strip existing metadata tags before writing new ones</span>
          </label>
          <PrimaryButton onClick={() => void handleApplyMeta()} disabled={busy || !file}>
            {busy ? "Writing metadata…" : "Update media tags"}
          </PrimaryButton>
          {outSummary && (
            <ResultBar
              headline={outSummary}
              actionLabel={outBytes ? "Save file" : undefined}
              onAction={outBytes ? () => saveOutputFile(outBytes, outName, outMime) : undefined}
            />
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Lossless remux via local ffmpeg sidecar — never leaves this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // Poster Tiler
  const handleSlicePoster = async () => {
    if (!file) {
      setError("Choose a photo first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const [cols, rows] = posterGrid.split("x").map(Number);
      const raw = await readToolboxFileBytes(file);
      const blob = new Blob([Uint8Array.from(raw)], { type: file.type || "image/png" });
      const bmp = await createImageBitmap(blob);
      const tiles = computePosterTiles(bmp.width, bmp.height, cols, rows);
      const zipEntries: Array<{ name: string; bytes: Uint8Array }> = [];
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");

      for (const t of tiles) {
        canvas.width = t.w;
        canvas.height = t.h;
        ctx.clearRect(0, 0, t.w, t.h);
        ctx.drawImage(bmp, t.x, t.y, t.w, t.h, 0, 0, t.w, t.h);
        const img = ctx.getImageData(0, 0, t.w, t.h);
        const png = await encodeRgbaToImageBytes(img.data, t.w, t.h, "png");
        zipEntries.push({ name: `poster-row${t.row}-col${t.col}.png`, bytes: png });
      }
      bmp.close?.();
      const zip = await createZipArchive(zipEntries, "balanced");
      setOutBytes(zip);
      setOutName("poster-tiles.zip");
      setOutMime("application/zip");
      setOutSummary(
        `Split photo into ${tiles.length} printable PNG tiles (${formatBytes(zip.byteLength)})`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not tile that image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <StepLabel step={1} label="YOUR LARGE PHOTO" />
        {file ? (
          <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
        ) : (
          <DropZone
            multiple={false}
            accept={[".jpg", ".jpeg", ".png", ".webp"]}
            onFilesSelected={(l) => l[0] && setFile(l[0])}
          />
        )}
        <SegmentedChoice
          ariaLabel="Poster grid size"
          value={posterGrid}
          onChange={setPosterGrid}
          options={[
            { value: "2x2", label: "2 × 2 (4 sheets)" },
            { value: "3x3", label: "3 × 3 (9 sheets)" },
            { value: "4x4", label: "4 × 4 (16 sheets)" },
          ]}
        />
        <PrimaryButton onClick={() => void handleSlicePoster()} disabled={busy || !file}>
          {busy ? "Slicing…" : "Create poster tiles ZIP"}
        </PrimaryButton>
        {outBytes && (
          <ResultBar
            headline={outSummary}
            actionLabel="Save ZIP"
            onAction={() => saveOutputFile(outBytes, outName, outMime)}
          />
        )}
        <p className="text-center text-xs text-[var(--muted)]">
          Your photo stays on this computer.
        </p>
      </div>
    </ToolLayout>
  );
}
