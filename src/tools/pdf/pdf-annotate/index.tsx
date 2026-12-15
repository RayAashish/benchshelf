import { useEffect, useState } from "react";
import { annotateSignOrRedactPdf } from "../../../core/engines/pdfAdvancedEngine";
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [kind, setKind] = useState<"text" | "highlight">("text");
  const [pageNum, setPageNum] = useState("1");
  const [text, setText] = useState("Reviewed offline");
  const [xPt, setXPt] = useState("72");
  const [yPt, setYPt] = useState("700");
  const [widthPt, setWidthPt] = useState("180");
  const [heightPt, setHeightPt] = useState("22");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; filename: string } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, kind, pageNum, text, xPt, yPt, widthPt, heightPt]);

  const handleApply = async () => {
    if (!file) {
      setError("Please drop a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await annotateSignOrRedactPdf(raw, [
        kind === "text"
          ? {
              type: "text",
              pageOneBased: Math.max(1, Number(pageNum) || 1),
              xPt: Number(xPt) || 72,
              yPt: Number(yPt) || 700,
              text: text.trim() || "Note",
              size: 13,
            }
          : {
              type: "highlight",
              pageOneBased: Math.max(1, Number(pageNum) || 1),
              xPt: Number(xPt) || 72,
              yPt: Number(yPt) || 700,
              widthPt: Math.max(10, Number(widthPt) || 180),
              heightPt: Math.max(8, Number(heightPt) || 22),
            },
      ]);
      setResult({ bytes: out.bytes, filename: replaceExtension(file.name, "pdf", "-annotated") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not annotate PDF.");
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
              title="Drop a PDF to annotate"
              subtitle="Add text notes or yellow highlights offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="ANNOTATION" />
          <SegmentedChoice<"text" | "highlight">
            ariaLabel="Annotation type"
            value={kind}
            onChange={setKind}
            options={[
              { value: "text", label: "Text note" },
              { value: "highlight", label: "Yellow highlight bar" },
            ]}
          />
          {kind === "text" && (
            <label className="block text-xs font-medium text-[var(--text)]">
              Text comment
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
          )}
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Page #
              <input
                type="number"
                min={1}
                value={pageNum}
                onChange={(e) => setPageNum(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              X (pt)
              <input
                type="number"
                value={xPt}
                onChange={(e) => setXPt(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Y from bottom (pt)
              <input
                type="number"
                value={yPt}
                onChange={(e) => setYPt(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
          </div>
          {kind === "highlight" && (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-[var(--text)]">
                Highlight width (pt)
                <input
                  type="number"
                  min={10}
                  value={widthPt}
                  onChange={(e) => setWidthPt(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-[var(--text)]">
                Highlight height (pt)
                <input
                  type="number"
                  min={8}
                  value={heightPt}
                  onChange={(e) => setHeightPt(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
                />
              </label>
            </div>
          )}
        </div>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Add annotation
        </PrimaryButton>

        {result && (
          <ResultBar
            headline="Annotation applied"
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
  id: "pdf-annotate",
  name: "PDF Annotate",
  category: "pdf",
  description: "Stamp text notes and semi-transparent yellow highlights directly onto PDF pages.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf annotate", "add note to pdf", "highlight pdf offline"],
  guide: {
    whatItDoes:
      "Places vector text labels or semi-transparent yellow highlight bars cleanly onto any PDF page.",
    steps: [
      "Drop a PDF file.",
      "Pick Text note or Yellow highlight bar and enter page and coordinates.",
      "Click Add annotation and save.",
    ],
    tips: [
      "Use PDF Page Dimensions first to see exact point bounds (standard US Letter is 612 × 792 pt).",
    ],
    goodToKnow: "Annotations embed directly onto the PDF canvas cleanly without cloud tools.",
  },
  component: View,
};

export default tool;
