import { useEffect, useState } from "react";
import { interleaveTwoPdfs } from "../../../core/engines/pdfAdvancedEngine";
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [oddFile, setOddFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [evenFile, setEvenFile] = useState<ToolboxFile | null>(null);
  const [reverseSecond, setReverseSecond] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setOddFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [oddFile, evenFile, reverseSecond]);

  const handleInterleave = async () => {
    if (!oddFile || !evenFile) {
      setError("Please select both PDF files first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const a = await readToolboxFileBytes(oddFile);
      const b = await readToolboxFileBytes(evenFile);
      const out = await interleaveTwoPdfs(a, b, reverseSecond);
      setResult(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not interleave those PDFs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <StepLabel step={1} label="FIRST PDF (ODD PAGES)" />
            {!oddFile ? (
              <DropZone
                compact
                accept={[".pdf"]}
                title="Drop front/odd PDF"
                subtitle="Pages 1, 3, 5…"
                onFilesSelected={(files) => files[0] && setOddFile(files[0])}
              />
            ) : (
              <FileCard file={oddFile} accept={[".pdf"]} onReplace={setOddFile} />
            )}
          </div>
          <div>
            <StepLabel step={2} label="SECOND PDF (EVEN PAGES)" />
            {!evenFile ? (
              <DropZone
                compact
                accept={[".pdf"]}
                title="Drop back/even PDF"
                subtitle="Pages 2, 4, 6…"
                onFilesSelected={(files) => files[0] && setEvenFile(files[0])}
              />
            ) : (
              <FileCard file={evenFile} accept={[".pdf"]} onReplace={setEvenFile} />
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)]">
          <input
            type="checkbox"
            checked={reverseSecond}
            onChange={(e) => setReverseSecond(e.target.checked)}
          />
          Reverse second PDF (flip order from simplex back-side scans)
        </label>

        <PrimaryButton
          onClick={() => void handleInterleave()}
          loading={loading}
          disabled={!oddFile || !evenFile}
        >
          Interleave pages
        </PrimaryButton>

        {result && oddFile && (
          <ResultBar
            headline={`Combined ${result.pageCount} interleaved pages`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() =>
              void saveOutputFile(
                result.bytes,
                replaceExtension(oddFile.name, "pdf", "-interleaved"),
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
  id: "pdf-interleave",
  name: "PDF Interleave",
  category: "pdf",
  description: "Collate pages alternately from two PDFs (A1, B1, A2, B2…) for two-sided scans.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf interleave", "alternate merge pdf", "duplex scan merge", "collate odd even pdf"],
  guide: {
    whatItDoes:
      "Zips two PDFs together page-by-page (`A1, B1, A2, B2`), optionally reversing the second stack automatically.",
    steps: [
      "Drop your odd-pages scan in step 1 and even-pages scan in step 2.",
      "Keep 'Reverse second PDF' checked if you flipped the paper stack upside-down into a single-sided scanner.",
      "Click Interleave pages and save.",
    ],
    tips: [
      "Turns two separate single-sided scan files into one properly ordered double-sided document.",
    ],
    goodToKnow: "If one PDF has extra pages, they append cleanly at the end.",
  },
  component: View,
};

export default tool;
