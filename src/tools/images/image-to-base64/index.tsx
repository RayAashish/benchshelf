import { useEffect, useState } from "react";
import { bytesToBase64 } from "../../../core/engines/codecs";
import { FORMAT_TO_MIME, validateImageBytes } from "../../../core/engines/imageEngine";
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

export type Base64ImageFormat = "data-url" | "raw";

export function encodeImageToBase64(
  bytes: Uint8Array,
  filename: string,
  mode: Base64ImageFormat
): string {
  const fmt = validateImageBytes(bytes, filename);
  const b64 = bytesToBase64(bytes, false);
  if (mode === "raw") return b64;
  return `data:${FORMAT_TO_MIME[fmt]};base64,${b64}`;
}

function ImageToBase64View() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [mode, setMode] = useState<Base64ImageFormat>("data-url");
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [file, mode]);

  const handleEncode = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      setOutput(encodeImageToBase64(bytes, file.name, mode));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not encode that image.");
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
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
              title="Drop an image here"
              subtitle="Supports JPG, PNG, WebP, GIF, and BMP"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="OUTPUT FORMAT" />
          <SegmentedChoice<Base64ImageFormat>
            ariaLabel="Base64 output format"
            value={mode}
            onChange={setMode}
            options={[
              { value: "data-url", label: "Data URL (HTML/CSS)" },
              { value: "raw", label: "Raw Base64" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleEncode()} disabled={!file}>
          Convert to Base64
        </PrimaryButton>

        {output !== null && file && (
          <div className="space-y-3">
            <ResultBar
              headline="Done. Base64 string ready"
              detail={`${output.length.toLocaleString()} characters (${formatBytes(output.length)})`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => void handleCopy()}
              secondaryActionLabel="Save .txt"
              onSecondaryAction={() =>
                void saveOutputFile(
                  output,
                  replaceExtension(file.name, "txt", "-base64"),
                  "text/plain"
                )
              }
            />
            <textarea
              readOnly
              aria-label="Encoded Base64 output"
              rows={4}
              value={output}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-to-base64",
  name: "Image to Base64",
  category: "images",
  description: "Turn an image file into a Base64 text string or Data URL.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"],
  keywords: ["base64", "data uri", "data url", "encode", "image", "inline"],
  guide: {
    whatItDoes: "Turns an image file into a Base64 string or CSS/HTML Data URL ready to copy.",
    steps: [
      "Drop any JPG, PNG, WebP, or SVG image in step 1.",
      "Choose Data URL (for HTML/CSS) or raw Base64.",
      "Copy the encoded output or save it to a text file.",
    ],
    tips: ["Keep images small (under ~50 KB) when embedding directly in CSS or email templates."],
    goodToKnow: "Useful for offline HTML reports and local prototyping.",
  },

  component: ImageToBase64View,
};

export default tool;
