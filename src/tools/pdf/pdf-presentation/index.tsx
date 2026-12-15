import { useEffect, useRef, useState } from "react";
import { assertPdfBytes, getPdfJs } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import { readToolboxFileBytes, type ToolboxFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [slideNum, setSlideNum] = useState(1);
  const [slideCount, setSlideCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfRef = useRef<{ numPages: number; getPage: (n: number) => Promise<unknown> } | null>(
    null
  );

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    pdfRef.current = null;
    setSlideNum(1);
    setSlideCount(0);
    setError(null);
    if (!file) return;
    let active = true;
    void (async () => {
      try {
        const raw = await readToolboxFileBytes(file);
        assertPdfBytes(raw);
        const pdfjs = await getPdfJs();
        const copy = new Uint8Array(raw.byteLength);
        copy.set(raw);
        const doc = await pdfjs.getDocument({ data: copy, useWorkerFetch: false }).promise;
        if (!active) return;
        pdfRef.current = doc as unknown as {
          numPages: number;
          getPage: (n: number) => Promise<unknown>;
        };
        setSlideCount(doc.numPages);
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : "Could not load presentation PDF.");
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  useEffect(() => {
    if (slideCount === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        setSlideNum((s) => Math.min(slideCount, s + 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        setSlideNum((s) => Math.max(1, s - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slideCount]);

  useEffect(() => {
    const doc = pdfRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || slideCount === 0) return;
    let active = true;
    void (async () => {
      try {
        const page = (await doc.getPage(slideNum)) as {
          getViewport: (o: { scale: number }) => { width: number; height: number };
          render: (o: {
            canvas: HTMLCanvasElement;
            canvasContext: CanvasRenderingContext2D;
            viewport: { width: number; height: number };
          }) => { promise: Promise<void> };
        };
        if (!active) return;
        const vp = page.getViewport({ scale: 1.6 });
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not render slide.");
      }
    })();
    return () => {
      active = false;
    };
  }, [slideNum, slideCount]);

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR SLIDE DECK PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF deck to present"
              subtitle="Use ← and → arrow keys to advance slides"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        {slideCount > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideNum((s) => Math.max(1, s - 1))}
                  disabled={slideNum <= 1}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium disabled:opacity-40"
                >
                  ← Previous
                </button>
                <span className="text-xs font-medium text-[var(--text)]">
                  Slide {slideNum} / {slideCount}
                </span>
                <button
                  type="button"
                  onClick={() => setSlideNum((s) => Math.min(slideCount, s + 1))}
                  disabled={slideNum >= slideCount}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
              <button
                type="button"
                onClick={() => void stageRef.current?.requestFullscreen?.()}
                className="min-h-[40px] rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-white"
              >
                Fullscreen deck
              </button>
            </div>

            <div
              ref={stageRef}
              className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-neutral-900 p-4"
            >
              <canvas
                ref={canvasRef}
                aria-label={`Presentation slide ${slideNum}`}
                className="max-h-[75vh] max-w-full rounded bg-white shadow-lg"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-presentation",
  name: "PDF Presentation",
  category: "pdf",
  description: "Present any PDF slide deck offline with arrow-key navigation and fullscreen view.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf presentation", "slideshow pdf", "present pdf fullscreen", "slide deck pdf"],
  guide: {
    whatItDoes:
      "Displays PDF pages as crisp widescreen slides centered over a distraction-free dark stage with keyboard arrow support.",
    steps: [
      "Drop a slide deck PDF.",
      "Click Fullscreen deck or step with the Left / Right arrow keys.",
      "Press Esc anytime to leave fullscreen.",
    ],
    tips: ["Turn `.pptx` files into presentation PDFs first with PowerPoint to PDF if needed."],
    goodToKnow: "Runs 100% locally with zero screen-sharing lag or external viewers.",
  },
  component: View,
};

export default tool;
