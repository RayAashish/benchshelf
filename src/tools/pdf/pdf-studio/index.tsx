import { useEffect, useState } from "react";
import {
  extractOddOrEvenPdfPages,
  flattenOrRasterizePdf,
  inspectPdfDeep,
  reversePdfPages,
  stampPdfTextOverlays,
  stripPdfMetadata,
  type PdfInspectionResult,
} from "../../../core/engines/pdfAdvancedEngine";
import { compressPdfBuffer } from "../../../core/engines/pdfEngine";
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

type StudioAction = "compress" | "page-numbers" | "reverse" | "odd" | "strip-meta" | "flatten";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [info, setInfo] = useState<PdfInspectionResult | null>(null);
  const [action, setAction] = useState<StudioAction>("compress");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    headline: string;
    filename: string;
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
    if (!file) {
      setInfo(null);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const raw = await readToolboxFileBytes(file);
        const parsed = await inspectPdfDeep(raw);
        if (active) setInfo(parsed);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not read PDF summary.");
      }
    })();
    return () => {
      active = false;
    };
  }, [file]);

  const handleRun = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      let outBytes: Uint8Array;
      let headline = "Done";
      if (action === "compress") {
        const c = await compressPdfBuffer(raw, "balanced");
        outBytes = c.bytes;
        headline = `Optimized (${formatBytes(outBytes.byteLength)})`;
      } else if (action === "page-numbers") {
        const n = await stampPdfTextOverlays(raw, {
          kind: "page-numbers",
          format: "page-of-total",
        });
        outBytes = n.bytes;
        headline = `Numbered ${n.pageCount} pages`;
      } else if (action === "reverse") {
        const r = await reversePdfPages(raw);
        outBytes = r.bytes;
        headline = `Reversed ${r.pageCount} pages`;
      } else if (action === "odd") {
        const o = await extractOddOrEvenPdfPages(raw, "odd");
        outBytes = o.bytes;
        headline = `Extracted ${o.pageCount} odd pages`;
      } else if (action === "strip-meta") {
        const m = await stripPdfMetadata(raw);
        outBytes = m.bytes;
        headline = "Metadata scrubbed";
      } else {
        const f = await flattenOrRasterizePdf(raw, false);
        outBytes = f.bytes;
        headline = "Form fields flattened";
      }
      setResult({
        bytes: outBytes,
        headline,
        filename: replaceExtension(file.name, "pdf", `-${action}`),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run studio action.");
    } finally {
      setLoading(false);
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
              title="Drop a PDF into PDF Studio"
              subtitle="Inspect properties and run fast cleanup actions offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        {info && (
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center text-xs">
            <div>
              <div className="text-[var(--muted)]">Pages</div>
              <div className="font-semibold text-[var(--text)]">{info.pageCount}</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">Version</div>
              <div className="font-semibold text-[var(--text)]">PDF {info.version}</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">Size</div>
              <div className="font-semibold text-[var(--text)]">{formatBytes(info.totalBytes)}</div>
            </div>
          </div>
        )}

        <div>
          <StepLabel step={2} label="CHOOSE ACTION" />
          <SegmentedChoice<StudioAction>
            ariaLabel="PDF Studio quick action"
            value={action}
            onChange={setAction}
            options={[
              { value: "compress", label: "Compress" },
              { value: "page-numbers", label: "Add page #s" },
              { value: "reverse", label: "Reverse pages" },
              { value: "odd", label: "Keep odd pages" },
              { value: "strip-meta", label: "Strip metadata" },
              { value: "flatten", label: "Flatten forms" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          Run action
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={result.headline}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-studio",
  name: "PDF Studio",
  category: "pdf",
  description:
    "Inspect a PDF and quickly compress, number, reverse, clean metadata, or flatten forms.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf studio", "pdf toolkit", "all in one pdf"],
  guide: {
    whatItDoes:
      "All-in-one PDF desk combining structural inspection with common cleanup, numbering, compression, and flattening tools.",
    steps: [
      "Drop a PDF file to view page count, spec version, and size immediately.",
      "Pick one of six studio actions.",
      "Click Run action and save.",
    ],
    tips: ["Use PDF Editor when you need to apply several transformations together in one file."],
    goodToKnow: "Original documents never leave your machine or get overwritten.",
  },
  component: View,
};

export default tool;
