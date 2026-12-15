import { useEffect, useState } from "react";
import { convertPptxToPdf } from "../../../core/engines/documentToPdfEngine";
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
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    pageCount: number;
    slideCount: number;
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
  }, [file]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please select a .pptx presentation first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await convertPptxToPdf(raw);
      setResult({ ...out, filename: replaceExtension(file.name, "pdf") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not convert presentation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR POWERPOINT (.PPTX) FILE" />
          {!file ? (
            <DropZone
              compact
              accept={[".pptx"]}
              title="Drop a .pptx deck here"
              subtitle="Each slide becomes one landscape PDF page"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pptx"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert PowerPoint to PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Converted ${result.slideCount} slide${result.slideCount === 1 ? "" : "s"}`}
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
  id: "pptx-to-pdf",
  name: "PowerPoint to PDF",
  category: "pdf",
  description:
    "Export .pptx presentation slide text and headings cleanly onto 16:9 PDF pages offline.",
  status: "ready",
  accepts: [".pptx"],
  keywords: ["pptx to pdf", "powerpoint to pdf", "slides to pdf", "deck pdf"],
  guide: {
    whatItDoes:
      "Unpacks .pptx slide XML locally and places slide titles and bullet points cleanly onto 16:9 PDF pages.",
    steps: [
      "Drop a .pptx presentation file.",
      "Click Convert PowerPoint to PDF.",
      "Click Save PDF to store the handout offline.",
    ],
    tips: ["Great for turning speaker slide decks into fast printable reading notes."],
    goodToKnow:
      "Renders slide titles and bullet text in a clean offline handout layout; embedded vector charts, themes, and animations are intentionally simplified.",
  },
  component: View,
};

export default tool;
