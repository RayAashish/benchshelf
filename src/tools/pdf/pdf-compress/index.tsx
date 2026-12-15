import { useEffect, useState } from "react";
import { compressPdfBuffer } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatSavingsSummary,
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

function PdfCompressView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<"smallest" | "balanced" | "best">("balanced");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    inputSize: number;
    filename: string;
    pageCount: number;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, preset]);

  const handleCompress = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await compressPdfBuffer(inputBytes, preset);
      setResult({
        bytes: out.bytes,
        inputSize: inputBytes.byteLength,
        filename: replaceExtension(file.name, "pdf", "-compressed"),
        pageCount: out.pageCount,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not compress that PDF.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a PDF here"
              subtitle="Shrink PDF file size directly on your computer"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="HOW SMALL?" />
          <SegmentedChoice<"smallest" | "balanced" | "best">
            ariaLabel="PDF compression strength"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "smallest", label: "Smallest" },
              { value: "balanced", label: "Balanced" },
              { value: "best", label: "Best quality" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleCompress()} loading={loading} disabled={!file}>
          Compress PDF
        </PrimaryButton>

        {result && summary && (
          <ResultBar
            headline={summary.headline}
            detail={`${summary.detail} · ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-compress",
  name: "Compress PDF",
  category: "pdf",
  description: "Make a PDF smaller so it is easy to share or upload.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "compress", "shrink", "optimize", "size"],
  guide: {
    whatItDoes:
      "Shrinks PDF size by packing streams cleanly and optionally lowering scan image weight.",
    steps: [
      "Drop your PDF in step 1.",
      "Pick Smallest, Balanced, or Best quality (lossless).",
      "Press Compress PDF and save the smaller file.",
    ],
    tips: ["If you need a specific limit like 'under 200 KB', use Compress PDF to size."],
    goodToKnow: "Runs directly inside Benchshelf; zero pages are uploaded.",
  },

  component: PdfCompressView,
};

export default tool;
