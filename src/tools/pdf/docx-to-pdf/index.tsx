import { useState } from "react";
import { convertDocxToPdf } from "../../../core/engines/documentToPdfEngine";
import type { Tool } from "../../../core/types";
import { PdfTransformView, SegmentedChoice } from "../../../core/ui";
import {
  DropZone,
  FileCard,
  StepLabel,
  ToolLayout,
  PrimaryButton,
  ResultBar,
} from "../../../core/ui";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import { useEffect } from "react";

void PdfTransformView;

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    pageCount: number;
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
  }, [file, pageSize]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please select a .docx file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await convertDocxToPdf(raw, { pageSize });
      setResult({ ...out, filename: replaceExtension(file.name, "pdf") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not convert Word document.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR WORD (.DOCX) FILE" />
          {!file ? (
            <DropZone
              compact
              accept={[".docx"]}
              title="Drop a Word .docx file here"
              subtitle="Reads OpenXML text & embedded images locally"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".docx"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PAGE SIZE" />
          <SegmentedChoice<"a4" | "letter">
            ariaLabel="Page paper size"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: "a4", label: "A4 (international)" },
              { value: "letter", label: "US Letter" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert Word to PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Converted ${result.pageCount}-page PDF`}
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
  id: "docx-to-pdf",
  name: "Word to PDF",
  category: "pdf",
  description: "Convert .docx Word documents into clean readable PDFs offline.",
  status: "ready",
  accepts: [".docx"],
  keywords: ["docx to pdf", "word to pdf", "convert word document", "microsoft word pdf"],
  guide: {
    whatItDoes:
      "Reads headings, paragraphs, bullet points, and embedded PNG/JPG media from .docx OpenXML archives cleanly offline.",
    steps: [
      "Drop a .docx Word file.",
      "Pick A4 or US Letter paper size.",
      "Click Convert Word to PDF and save.",
    ],
    tips: [
      "Use it for sharing drafts, letters, or handouts privately without cloud office suites.",
    ],
    goodToKnow:
      "Extracts text, headings, lists, and embedded PNG/JPG pictures offline cleanly; intricate multi-column tables, headers, or custom fonts simplify into linear page flow.",
  },
  component: View,
};

export default tool;
