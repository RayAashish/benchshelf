import { useEffect, useState } from "react";
import { renderImageInMockup, type MockupFrameKind } from "../../../core/engines/mockupEngine";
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
  BeforeAfterPreview,
  DropZone,
  FileCard,
  MoreOptions,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const kind: MockupFrameKind = "macos";
  const [title, setTitle] = useState("Benchshelf App");
  const url = "localhost";
  const [backgroundA, setBackgroundA] = useState("#E8EEFF");
  const [backgroundB, setBackgroundB] = useState("#F7F6F3");
  const [padding, setPadding] = useState(56);
  const [darkChrome, setDarkChrome] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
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
  }, [file, kind, title, url, backgroundA, backgroundB, padding, darkChrome]);

  const handleRender = async () => {
    if (!file) {
      setError("Please drop a screenshot first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await renderImageInMockup(raw, file.type || "image/png", {
        kind,
        title,
        url,
        backgroundA,
        backgroundB,
        padding,
        darkChrome,
      });
      setResult({
        beforeBytes: raw,
        bytes: out.bytes,
        filename: replaceExtension(file.name, "png", "-mockup"),
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render mockup frame.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR SCREENSHOT" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a screenshot here"
              subtitle="Framed smoothly offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="FRAME STYLE" />

          <label className="block text-xs font-medium text-[var(--text)]">
            Window title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Backdrop start
              <input
                type="color"
                value={backgroundA}
                onChange={(e) => setBackgroundA(e.target.value)}
                className="h-8 w-10 rounded"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Backdrop end
              <input
                type="color"
                value={backgroundB}
                onChange={(e) => setBackgroundB(e.target.value)}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <label className="block text-xs font-medium text-[var(--text)]">
              Outer padding ({padding}px)
              <input
                type="range"
                min={20}
                max={140}
                step={4}
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={darkChrome}
                onChange={(e) => setDarkChrome(e.target.checked)}
              />
              Dark window bar / bezel
            </label>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleRender()} loading={loading} disabled={!file}>
          Create mockup
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Mockup ready"
              detail={`${result.width} × ${result.height} PNG · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() => void saveOutputFile(result.bytes, result.filename, "image/png")}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/png"}
              afterBytes={result.bytes}
              afterMime="image/png"
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "macos-window-frame",
  name: "macOS Window Frame",
  category: "images",
  description:
    "Add classic macOS traffic-light window bars and soft drop shadow to any screenshot.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["macos window frame", "mac screenshot frame", "traffic lights", "window chrome"],
  guide: {
    whatItDoes:
      "Frames screenshots with clean macOS title chrome, window shadow, and soft gradient backdrop.",
    steps: [
      "Drop an app screenshot.",
      "Optionally type a short window title or switch to dark chrome.",
      "Click Create mockup and save the PNG.",
    ],
    tips: ["Great for product changelogs, release posts, and help documentation."],
    goodToKnow: "Adds rounded window edges around your screenshot without stretching its pixels.",
  },
  component: View,
};

export default tool;
