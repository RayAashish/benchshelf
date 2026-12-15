import { useEffect, useState } from "react";
import {
  inspectImageFile,
  type ImageInspectionSummary,
} from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { DropZone, FileCard, StepLabel, ToolLayout } from "../../../core/ui";

export function formatCompareSummary(
  left: ImageInspectionSummary,
  right: ImageInspectionSummary
): { sizeDeltaLabel: string; sameDimensions: boolean } {
  const diff = right.byteLength - left.byteLength;
  const pct = left.byteLength > 0 ? Math.round((Math.abs(diff) / left.byteLength) * 100) : 0;
  const sizeDeltaLabel =
    diff === 0
      ? "Identical file size"
      : diff < 0
        ? `Right is ${formatBytes(Math.abs(diff))} (${pct}%) smaller`
        : `Right is ${formatBytes(diff)} (${pct}%) larger`;
  return {
    sizeDeltaLabel,
    sameDimensions: left.width === right.width && left.height === right.height,
  };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [leftFile, setLeftFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [rightFile, setRightFile] = useState<ToolboxFile | null>(null);
  const [split, setSplit] = useState(50);
  const [leftData, setLeftData] = useState<{ url: string; info: ImageInspectionSummary } | null>(
    null
  );
  const [rightData, setRightData] = useState<{ url: string; info: ImageInspectionSummary } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setLeftFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!leftFile) {
      setLeftData(null);
      return;
    }
    let active = true;
    let url: string | null = null;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(leftFile);
        const info = inspectImageFile(bytes, leftFile.name);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        url = URL.createObjectURL(new Blob([copy.buffer], { type: FORMAT_TO_MIME[info.format] }));
        if (active) setLeftData({ url, info });
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load Left image.");
      }
    })();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [leftFile]);

  useEffect(() => {
    if (!rightFile) {
      setRightData(null);
      return;
    }
    let active = true;
    let url: string | null = null;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(rightFile);
        const info = inspectImageFile(bytes, rightFile.name);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        url = URL.createObjectURL(new Blob([copy.buffer], { type: FORMAT_TO_MIME[info.format] }));
        if (active) setRightData({ url, info });
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load Right image.");
      }
    })();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [rightFile]);

  const summary =
    leftData && rightData ? formatCompareSummary(leftData.info, rightData.info) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <StepLabel step={1} label="LEFT (BEFORE)" />
            {!leftFile ? (
              <DropZone
                compact
                accept={[".png", ".jpg", ".jpeg", ".webp"]}
                title="Drop first image"
                subtitle="Before / original"
                onFilesSelected={(files) => files[0] && setLeftFile(files[0])}
              />
            ) : (
              <FileCard
                file={leftFile}
                accept={[".png", ".jpg", ".jpeg", ".webp"]}
                onReplace={setLeftFile}
              />
            )}
          </div>
          <div>
            <StepLabel step={2} label="RIGHT (AFTER)" />
            {!rightFile ? (
              <DropZone
                compact
                accept={[".png", ".jpg", ".jpeg", ".webp"]}
                title="Drop second image"
                subtitle="After / edited"
                onFilesSelected={(files) => files[0] && setRightFile(files[0])}
              />
            ) : (
              <FileCard
                file={rightFile}
                accept={[".png", ".jpg", ".jpeg", ".webp"]}
                onReplace={setRightFile}
              />
            )}
          </div>
        </div>

        {leftData && rightData && summary && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <img src={rightData.url} alt="Right comparison" className="block w-full" />
              <img
                src={leftData.url}
                alt="Left comparison"
                style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
                className="absolute inset-0 block h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                style={{ left: `${split}%` }}
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                <span>
                  Left ({leftData.info.width}×{leftData.info.height})
                </span>
                <span>{summary.sizeDeltaLabel}</span>
                <span>
                  Right ({rightData.info.width}×{rightData.info.height})
                </span>
              </div>
              <input
                type="range"
                aria-label="Comparison slider position"
                min={0}
                max={100}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="h-2 w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-compare",
  name: "Image Compare",
  category: "images",
  description: "Compare any two images side by side with an interactive split-screen slider.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["image compare", "before after slider", "diff image", "visual compare"],
  guide: {
    whatItDoes:
      "Overlays two images inside one frame with a draggable split-screen curtain and file-size comparison.",
    steps: [
      "Drop your Before image in step 1 and After image in step 2.",
      "Drag the Comparison slider left and right to spot compression or colour shifts.",
    ],
    tips: ["Use it to inspect fine text sharpness after compressing or resizing photos."],
    goodToKnow: "Both images compare locally in browser memory without uploads.",
  },
  component: View,
};

export default tool;
