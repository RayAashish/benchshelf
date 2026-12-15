import { useEffect, useState } from "react";
import { createZipArchive, type ZipLevel } from "../../../core/engines/zipEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatSavingsSummary,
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
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function ZipCreateView() {
  const { consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [level, setLevel] = useState<ZipLevel>("balanced");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; inputSize: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files, level]);

  const handlePack = async () => {
    if (files.length === 0) {
      setError("Please add at least one file to pack.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const entries = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          bytes: await readToolboxFileBytes(f),
        }))
      );
      const totalIn = entries.reduce((sum, e) => sum + e.bytes.byteLength, 0);
      const zipped = await createZipArchive(entries, level);
      setResult({ bytes: zipped, inputSize: totalIn });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not create that ZIP archive.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILES" />
          {files.length === 0 ? (
            <DropZone
              compact
              multiple
              title="Drop files here"
              subtitle="Combine one or more files into a single ZIP"
              buttonLabel="Choose files"
              onFilesSelected={(selected) => setFiles(selected)}
            />
          ) : (
            <MultiFileList
              files={files}
              onChange={setFiles}
              allowReorder={false}
              addLabel="Add more files"
            />
          )}
        </div>

        <div>
          <StepLabel step={2} label="COMPRESSION" />
          <SegmentedChoice<ZipLevel>
            ariaLabel="ZIP compression level"
            value={level}
            onChange={setLevel}
            options={[
              { value: "smallest", label: "Smallest" },
              { value: "balanced", label: "Balanced" },
              { value: "store", label: "Fastest (no compression)" },
            ]}
          />
        </div>

        <PrimaryButton
          onClick={() => void handlePack()}
          loading={loading}
          disabled={files.length === 0}
        >
          Create ZIP
        </PrimaryButton>

        {result && summary && (
          <ResultBar
            headline={summary.headline}
            detail={`${files.length} ${files.length === 1 ? "file" : "files"} · ${summary.detail}`}
            actionLabel="Save ZIP"
            onAction={() => void saveOutputFile(result.bytes, "archive.zip", "application/zip")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "zip-create",
  name: "Create ZIP",
  category: "files",
  description: "Pack multiple files into one tidy ZIP archive on your computer.",
  status: "ready",
  accepts: ["*"],
  keywords: ["zip", "archive", "compress", "pack", "bundle", "files"],
  guide: {
    whatItDoes:
      "Packs multiple files together into one compressed ZIP archive cleanly on your computer.",
    steps: [
      "Drop or choose the files you want to archive in step 1.",
      "Pick Balanced, Smallest, or Store compression speed.",
      "Press Create ZIP and save the .zip archive.",
    ],
    tips: ["ZIP files bundle folders of documents so they are quick to back up or share."],
    goodToKnow: "Runs directly in Rust desktop code; original files stay untouched.",
  },

  component: ZipCreateView,
};

export default tool;
