import { useEffect, useState } from "react";
import { mergePdfBuffers } from "../../../core/engines/pdfEngine";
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
  MultiFileList,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function PdfMergeView() {
  const { consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files]);

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please add at least two PDF files to combine.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const buffers = await Promise.all(files.map(readToolboxFileBytes));
      const merged = await mergePdfBuffers(buffers);
      setResult(merged);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not merge those PDF files.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILES" />
          {files.length === 0 ? (
            <DropZone
              compact
              multiple
              accept={tool.accepts}
              title="Drop PDF files here"
              subtitle="Pick two or more PDFs to combine in order"
              buttonLabel="Choose PDFs"
              onFilesSelected={(selected) => setFiles(selected)}
            />
          ) : (
            <MultiFileList
              files={files}
              onChange={setFiles}
              accept={tool.accepts}
              addLabel="Add another PDF"
            />
          )}
        </div>

        <PrimaryButton
          onClick={() => void handleMerge()}
          loading={loading}
          disabled={files.length < 2}
        >
          Merge PDFs
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Merged ${files.length} files (${result.pageCount} pages)`}
            detail={`File size: ${formatBytes(result.bytes.byteLength)}`}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, "merged.pdf", "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-merge",
  name: "Merge PDF",
  category: "pdf",
  description: "Combine two or more PDF documents into a single file.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "merge", "combine", "join", "append"],
  guide: {
    whatItDoes: "Combines two or more PDF files in order into one clean PDF document.",
    steps: [
      "Drop or choose two or more PDFs in step 1.",
      "Reorder files up or down into your preferred page order.",
      "Press Merge PDFs and save the combined document.",
    ],
    tips: ["You can keep adding extra PDFs before hitting Merge."],
    goodToKnow: "Preserves original vector text, forms, and page quality.",
  },

  component: PdfMergeView,
};

export default tool;
