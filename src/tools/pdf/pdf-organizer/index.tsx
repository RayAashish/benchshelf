import { useEffect, useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { getPdfJs, loadPdfDocument } from "../../../core/engines/pdfEngine";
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
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export interface OrganizerPageSlot {
  sourceIndex: number; // 0-based
  extraRotation: 0 | 90 | 180 | 270;
  thumbUrl?: string;
}

export async function applyOrganizedPages(
  bytes: Uint8Array,
  slots: Array<{ sourceIndex: number; extraRotation: 0 | 90 | 180 | 270 }>
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (slots.length === 0) {
    throw new Error("Keep at least one page in your organized PDF.");
  }
  const src = await loadPdfDocument(bytes);
  const out = await PDFDocument.create();
  out.setProducer("Benchshelf");
  const copied = await out.copyPages(
    src,
    slots.map((s) => s.sourceIndex)
  );
  copied.forEach((p, idx) => {
    const rot = slots[idx].extraRotation;
    if (rot !== 0) {
      const current = p.getRotation().angle;
      p.setRotation(degrees((current + rot) % 360));
    }
    out.addPage(p);
  });
  return {
    bytes: new Uint8Array(await out.save({ useObjectStreams: true })),
    pageCount: out.getPageCount(),
  };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [slots, setSlots] = useState<OrganizerPageSlot[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) {
      setSlots([]);
      return;
    }
    let active = true;
    setError(null);
    setResult(null);
    setLoadingThumbs(true);
    void (async () => {
      try {
        const raw = await readToolboxFileBytes(file);
        const doc = await loadPdfDocument(raw);
        const count = doc.getPageCount();
        const initial: OrganizerPageSlot[] = Array.from({ length: count }, (_, i) => ({
          sourceIndex: i,
          extraRotation: 0,
        }));
        if (active) setSlots(initial);

        if (typeof document !== "undefined") {
          const pdfjs = await getPdfJs();
          const copy = new Uint8Array(raw.byteLength);
          copy.set(raw);
          const renderedDoc = await pdfjs.getDocument({ data: copy, useWorkerFetch: false })
            .promise;
          const maxThumbs = Math.min(count, 40);
          for (let i = 1; i <= maxThumbs; i++) {
            if (!active) break;
            const page = await renderedDoc.getPage(i);
            const vp = page.getViewport({ scale: 0.3 });
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.floor(vp.width));
            canvas.height = Math.max(1, Math.floor(vp.height));
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
              const thumbUrl = canvas.toDataURL("image/jpeg", 0.75);
              if (active) {
                setSlots((prev) =>
                  prev.map((slot) => (slot.sourceIndex === i - 1 ? { ...slot, thumbUrl } : slot))
                );
              }
            }
          }
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load PDF pages.");
      } finally {
        if (active) setLoadingThumbs(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  const moveSlot = (from: number, to: number) => {
    if (to < 0 || to >= slots.length || from === to) return;
    setSlots((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setResult(null);
  };

  const rotateSlot = (idx: number) => {
    setSlots((prev) =>
      prev.map((s, i) =>
        i === idx
          ? { ...s, extraRotation: ((s.extraRotation + 90) % 360) as 0 | 90 | 180 | 270 }
          : s
      )
    );
    setResult(null);
  };

  const handleSave = async () => {
    if (!file) return;
    setSaving(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await applyOrganizedPages(raw, slots);
      setResult(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export organized PDF.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to reorder thumbnails"
              subtitle="Drag pages, rotate individual pages, or remove extras"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        {slots.length > 0 && (
          <div className="space-y-3">
            <StepLabel
              step={2}
              label={`ORGANIZE ${slots.length} PAGE${slots.length === 1 ? "" : "S"}${loadingThumbs ? " (RENDERING THUMBNAILS…)" : ""}`}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {slots.map((slot, idx) => (
                <div
                  key={`${slot.sourceIndex}-${idx}`}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveSlot(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5"
                >
                  <div className="mb-2 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-[var(--bg)]">
                    {slot.thumbUrl ? (
                      <img
                        src={slot.thumbUrl}
                        alt={`Page ${slot.sourceIndex + 1}`}
                        style={{ transform: `rotate(${slot.extraRotation}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform"
                      />
                    ) : (
                      <span className="font-mono text-sm font-semibold text-[var(--muted)]">
                        Page {slot.sourceIndex + 1}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-medium text-[var(--text)]">
                      Orig #{slot.sourceIndex + 1}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label={`Move page ${slot.sourceIndex + 1} earlier`}
                        onClick={() => moveSlot(idx, idx - 1)}
                        disabled={idx === 0}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 disabled:opacity-40"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={`Move page ${slot.sourceIndex + 1} later`}
                        onClick={() => moveSlot(idx, idx + 1)}
                        disabled={idx === slots.length - 1}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 disabled:opacity-40"
                      >
                        →
                      </button>
                      <button
                        type="button"
                        aria-label={`Rotate page ${slot.sourceIndex + 1}`}
                        onClick={() => rotateSlot(idx)}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5"
                      >
                        ↻
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete page ${slot.sourceIndex + 1}`}
                        onClick={() => {
                          setSlots((prev) => prev.filter((_, j) => j !== idx));
                          setResult(null);
                        }}
                        disabled={slots.length <= 1}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 text-red-600 disabled:opacity-40"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <PrimaryButton
          onClick={() => void handleSave()}
          loading={saving}
          disabled={!file || slots.length === 0}
        >
          Save organized PDF
        </PrimaryButton>

        {result && file && (
          <ResultBar
            headline={`Organized ${result.pageCount} pages`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() =>
              void saveOutputFile(
                result.bytes,
                replaceExtension(file.name, "pdf", "-organized"),
                "application/pdf"
              )
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-organizer",
  name: "PDF Organizer",
  category: "pdf",
  description: "Visually reorder, rotate, and delete individual PDF pages with thumbnail previews.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf organizer", "drag reorder pdf", "pdf page thumbnails", "rotate individual pages"],
  guide: {
    whatItDoes:
      "Displays rendered thumbnails of every PDF page so you can drag cards or use keyboard buttons to reorder, rotate 90°, or delete specific pages.",
    steps: [
      "Drop a PDF document into step 1.",
      "Drag thumbnails or click arrow, rotate, and delete buttons on each page card.",
      "Click Save organized PDF to build the clean output.",
    ],
    tips: [
      "Keyboard users can rearrange every page easily using the ←, →, ↻, and × buttons on each card.",
    ],
    goodToKnow:
      "Renders up to 40 thumbnail previews smoothly in memory; extra pages stay labeled cleanly.",
  },
  component: View,
};

export default tool;
