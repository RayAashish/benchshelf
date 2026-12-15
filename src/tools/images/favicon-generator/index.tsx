import { useEffect, useState } from "react";
import { generateFaviconPackZip } from "../../../core/engines/imageEngine";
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
  FileCard,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function FaviconGeneratorView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zipBytes, setZipBytes] = useState<Uint8Array | null>(null);

  useEffect(() => {
    setZipBytes(null);
    setError(null);
  }, [file]);

  const handleGenerate = async () => {
    if (!file) {
      setError("Please choose a square logo or image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const pack = await generateFaviconPackZip(bytes, file.name);
      setZipBytes(pack);
    } catch (err) {
      setZipBytes(null);
      setError(err instanceof Error ? err.message : "Could not generate favicon pack.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop your logo or icon image"
              subtitle="Best with a square PNG or JPG (at least 512×512)"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
          Includes <code className="font-mono text-[var(--text)]">favicon.ico</code> (16, 32, 48),
          Apple Touch icon (180×180), Android icons (192 &amp; 512), and{" "}
          <code className="font-mono text-[var(--text)]">site.webmanifest</code>.
        </div>

        <PrimaryButton onClick={() => void handleGenerate()} loading={loading} disabled={!file}>
          Generate favicon pack
        </PrimaryButton>

        {zipBytes && (
          <ResultBar
            headline="Done. Favicon ZIP pack ready"
            detail={`8 files packed (${formatBytes(zipBytes.byteLength)})`}
            actionLabel="Save ZIP"
            onAction={() => void saveOutputFile(zipBytes, "favicons.zip", "application/zip")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "favicon-generator",
  name: "Favicon Generator",
  category: "images",
  description: "Create a complete website favicon.ico and app icon pack from one image.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["favicon", "ico", "icon", "apple-touch-icon", "webmanifest", "website"],
  guide: {
    whatItDoes:
      "Generates a complete favicon pack (.ico, 16–512 px PNGs, Apple Touch icon, and webmanifest) in a ZIP.",
    steps: [
      "Drop a square logo or PNG icon in step 1.",
      "Press Generate favicon pack.",
      "Save the ready-to-upload favicons.zip bundle.",
    ],
    tips: ["Start with at least a 512 × 512 px PNG so small 16 px icons scale cleanly."],
    goodToKnow: "Produces multi-size .ico plus mobile icons without uploading logos online.",
  },

  component: FaviconGeneratorView,
};

export default tool;
