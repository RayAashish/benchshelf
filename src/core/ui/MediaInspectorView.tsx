import { useEffect, useMemo, useState } from "react";
import { renderAudioVisualSvg } from "../engines/audioSynthEngine";
import { processMediaFile } from "../engines/mediaEngine";
import { inspectMediaFile, type MediaInspectionReport } from "../engines/mediaInspectEngine";
import { isTauri } from "../runtime/env";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  getExtension,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface MediaInspectorViewProps {
  toolId: string;
  title: string;
  description: string;
  accept: string[];
  mode: "inspect" | "waveform" | "spectrogram";
}

function formatDuration(sec?: number): string {
  if (typeof sec !== "number" || !Number.isFinite(sec)) return "Unknown";
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/**
 * Shared inspector and visual renderer view for media info, audio/video inspectors,
 * waveforms, and spectrograms.
 */
export function MediaInspectorView({
  toolId,
  title,
  description,
  accept,
  mode,
}: MediaInspectorViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<MediaInspectionReport | null>(null);
  const [visualBytes, setVisualBytes] = useState<Uint8Array | null>(null);
  const [visualExt, setVisualExt] = useState<"png" | "svg">("svg");
  const [savedPath, setSavedPath] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingFile) return;
    const ext = getExtension(pendingFile.name);
    if (accept.includes(ext) || accept.includes("*")) {
      const next = consumePendingFile();
      if (next) {
        setFile(next);
        setReport(null);
        setVisualBytes(null);
        setError(null);
      }
    }
  }, [pendingFile, accept, consumePendingFile]);

  const previewUrl = useMemo(() => {
    if (!visualBytes) return null;
    const copy = new Uint8Array(visualBytes);
    const mime = visualExt === "png" ? "image/png" : "image/svg+xml";
    return URL.createObjectURL(new Blob([copy.buffer], { type: mime }));
  }, [visualBytes, visualExt]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleAnalyze = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setSavedPath(null);
    try {
      const info = await inspectMediaFile(file);
      setReport(info);

      if (mode === "waveform" || mode === "spectrogram") {
        const bytes = await readToolboxFileBytes(file);
        const svgBytes = renderAudioVisualSvg(
          mode === "waveform" ? "waveform" : "spectrogram",
          bytes,
          file.name
        );
        setVisualBytes(svgBytes);
        setVisualExt("svg");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not inspect that media file.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!file) return;
    if (mode === "inspect" && report) {
      await saveOutputFile(
        JSON.stringify(report, null, 2),
        replaceExtension(file.name, "json", "-info"),
        "application/json"
      );
      return;
    }

    if ((mode === "waveform" || mode === "spectrogram") && isTauri() && file.nativePath) {
      const out = await processMediaFile({
        file,
        operation: mode === "waveform" ? "audio-waveform" : "audio-spectrogram",
        format: "png",
        suggestedName: replaceExtension(file.name, "png", `-${mode}`),
      });
      if (out.outputPath) setSavedPath(out.outputPath);
      return;
    }

    if (visualBytes) {
      await saveOutputFile(
        visualBytes,
        replaceExtension(file.name, visualExt, `-${mode}`),
        visualExt === "png" ? "image/png" : "image/svg+xml"
      );
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR MEDIA FILE" />
          {!file ? (
            <DropZone
              accept={accept}
              title="Drop a media file here"
              subtitle="Inspect streams, codecs, duration, and frequency energy offline"
              onFilesSelected={(picked) => {
                if (picked[0]) {
                  setFile(picked[0]);
                  setReport(null);
                  setVisualBytes(null);
                  setError(null);
                }
              }}
            />
          ) : (
            <FileCard
              file={file}
              accept={accept}
              onReplace={(next) => {
                setFile(next);
                setReport(null);
                setVisualBytes(null);
                setError(null);
              }}
            />
          )}
        </div>

        <PrimaryButton disabled={!file} loading={busy} onClick={() => void handleAnalyze()}>
          {mode === "inspect"
            ? "Inspect file"
            : mode === "waveform"
              ? "Draw waveform"
              : "Generate spectrogram"}
        </PrimaryButton>

        {report && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-3">
              <div>
                <div className="text-xs text-[var(--muted)]">Container</div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                  {report.container}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">File size</div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                  {formatBytes(report.fileSize)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">Duration</div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                  {formatDuration(report.durationSeconds)}
                </div>
              </div>
              {report.hasVideo && (
                <div>
                  <div className="text-xs text-[var(--muted)]">Video</div>
                  <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                    {report.width && report.height ? `${report.width}x${report.height}` : "Video"}{" "}
                    {report.videoCodec ? `(${report.videoCodec})` : ""}
                  </div>
                </div>
              )}
              {report.hasAudio && (
                <div>
                  <div className="text-xs text-[var(--muted)]">Audio</div>
                  <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                    {report.audioCodec ?? "Audio"}
                    {report.sampleRate ? ` · ${report.sampleRate} Hz` : ""}
                    {report.channels ? ` · ${report.channels}` : ""}
                  </div>
                </div>
              )}
              {typeof report.bitrateKbps === "number" && (
                <div>
                  <div className="text-xs text-[var(--muted)]">Bitrate</div>
                  <div className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                    {report.bitrateKbps} kbps
                  </div>
                </div>
              )}
            </div>

            {previewUrl && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <img
                  src={previewUrl}
                  alt={`${mode} visualization for ${report.fileName}`}
                  className="w-full rounded-xl"
                />
              </div>
            )}

            <ResultBar
              headline={
                mode === "inspect"
                  ? `Inspected ${report.container}`
                  : mode === "waveform"
                    ? "Waveform ready"
                    : "Spectrogram ready"
              }
              detail={report.fileName}
              actionLabel={mode === "inspect" ? "Save JSON" : isTauri() ? "Save PNG" : "Save SVG"}
              onAction={() => void handleSave()}
              savedPath={savedPath}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
