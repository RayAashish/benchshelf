import { useEffect, useRef, useState } from "react";
import { assertPdfBytes, getPdfJs } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import { readToolboxFileBytes, type ToolboxFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [pageNum, setPageNum] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState<"1" | "1.35" | "1.75">("1.35");
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<{ numPages: number; getPage: (n: number) => Promise<unknown> } | null>(
    null
  );

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    pdfDocRef.current = null;
    setPageNum(1);
    setPageCount(0);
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
        pdfDocRef.current = doc as unknown as {
          numPages: number;
          getPage: (n: number) => Promise<unknown>;
        };
        setPageCount(doc.numPages);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not open PDF.");
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || pageCount === 0) return;
    let active = true;
    setRendering(true);
    void (async () => {
      try {
        const page = (await doc.getPage(pageNum)) as {
          getViewport: (o: { scale: number }) => { width: number; height: number };
          render: (o: {
            canvas: HTMLCanvasElement;
            canvasContext: CanvasRenderingContext2D;
            viewport: { width: number; height: number };
          }) => { promise: Promise<void> };
        };
        if (!active) return;
        const vp = page.getViewport({ scale: Number(zoom) });
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not render PDF page.");
      } finally {
        if (active) setRendering(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [pageNum, pageCount, zoom]);

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to read locally"
              subtitle="Renders pages safely via bundled pdf.js"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        {pageCount > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                  disabled={pageNum <= 1}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium disabled:opacity-40"
                >
                  ← Prev
                </button>
                <span className="text-xs font-medium text-[var(--text)]">
                  Page {pageNum} of {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPageNum((p) => Math.min(pageCount, p + 1))}
                  disabled={pageNum >= pageCount}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
              <SegmentedChoice<"1" | "1.35" | "1.75">
                ariaLabel="Reader zoom"
                value={zoom}
                onChange={setZoom}
                options={[
                  { value: "1", label: "100%" },
                  { value: "1.35", label: "135%" },
                  { value: "1.75", label: "175%" },
                ]}
              />
            </div>

            <div className="max-h-[540px] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <canvas
                ref={canvasRef}
                aria-label={`PDF page ${pageNum}`}
                className="mx-auto block max-w-full rounded bg-white shadow"
              />
              {rendering && (
                <p className="mt-2 text-center text-xs text-[var(--muted)]">Rendering page…</p>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-viewer",
  name: "PDF Viewer",
  category: "pdf",
  description: "Read any PDF safely offline page by page with adjustable zoom.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf viewer", "read pdf offline", "open pdf safely", "pdf reader"],
  guide: {
    whatItDoes:
      "Opens PDF documents safely inside Benchshelf using sandboxed local canvas rendering without touching external links or plugins.",
    steps: [
      "Drop a PDF file into step 1.",
      "Turn pages with Prev/Next and pick comfortable reading zoom.",
      "Close or replace the file anytime cleanly.",
    ],
    tips: ["Use 175% zoom when proofing small footnotes or tabular spreadsheets."],
    goodToKnow: "JavaScript actions embedded inside untrusted PDFs never execute in this reader.",
  },
  component: View,
};

export default tool;
