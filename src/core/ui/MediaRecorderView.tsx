import { useEffect, useMemo, useRef, useState } from "react";
import {
  blobToRecordingResult,
  describeCapturePermissionError,
  pickSupportedRecordingMime,
  requestCaptureStream,
  type RecorderMode,
  type RecordingResult,
} from "../engines/recorderEngine";
import { formatBytes, saveOutputFile } from "../runtime/fileTypes";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface MediaRecorderViewProps {
  toolId: string;
  title: string;
  description: string;
  mode: RecorderMode;
}

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Shared local capture view for voice, webcam, and screen recordings.
 * Never activates microphone, camera, or screen capture until the user clicks Start Recording.
 */
export function MediaRecorderView({ toolId, title, description, mode }: MediaRecorderViewProps) {
  const [status, setStatus] = useState<"idle" | "recording" | "paused">("idle");
  const [includeAudio, setIncludeAudio] = useState(mode !== "screen");
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState<RecordingResult | null>(null);

  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const stopHardware = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      stopHardware();
    };
  }, []);

  const playbackUrl = useMemo(() => {
    if (!recording) return null;
    return URL.createObjectURL(recording.blob);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (playbackUrl) URL.revokeObjectURL(playbackUrl);
    };
  }, [playbackUrl]);

  const handleStart = async () => {
    setError(null);
    setRecording(null);
    setElapsed(0);
    chunksRef.current = [];

    try {
      const stream = await requestCaptureStream(mode, { includeAudio });
      streamRef.current = stream;

      if (liveVideoRef.current && mode !== "voice") {
        liveVideoRef.current.srcObject = stream;
        if (typeof liveVideoRef.current.play === "function") {
          void Promise.resolve(liveVideoRef.current.play()).catch(() => {});
        }
      }

      const { mimeType, extension } = pickSupportedRecordingMime(mode);
      const recorder =
        typeof MediaRecorder !== "undefined"
          ? mimeType && MediaRecorder.isTypeSupported(mimeType)
            ? new MediaRecorder(stream, { mimeType })
            : new MediaRecorder(stream)
          : null;

      if (!recorder) {
        stopHardware();
        setError("MediaRecorder is not supported in this runtime view.");
        return;
      }

      recorderRef.current = recorder;
      startedAtRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const dur = Math.max(0.1, (Date.now() - startedAtRef.current) / 1000);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType });
        stopHardware();
        setStatus("idle");
        void blobToRecordingResult(blob, extension, dur).then((res) => {
          setRecording(res);
        });
      };

      // If OS stops screen sharing externally, finalize gracefully
      for (const track of stream.getTracks()) {
        track.addEventListener("ended", () => {
          if (recorder.state !== "inactive") {
            recorder.stop();
          }
        });
      }

      recorder.start(250);
      setStatus("recording");
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      stopHardware();
      setStatus("idle");
      setError(describeCapturePermissionError(err, mode));
    }
  };

  const handleStop = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      stopHardware();
      setStatus("idle");
    }
  };

  const handlePauseToggle = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (rec.state === "recording" && typeof rec.pause === "function") {
      rec.pause();
      setStatus("paused");
    } else if (rec.state === "paused" && typeof rec.resume === "function") {
      rec.resume();
      setStatus("recording");
    }
  };

  const defaultName =
    mode === "voice"
      ? `voice-recording.${recording?.extension ?? "webm"}`
      : mode === "webcam"
        ? `webcam-recording.${recording?.extension ?? "webm"}`
        : `screen-recording.${recording?.extension ?? "webm"}`;

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--muted)]">
          Nothing records until you click <strong>Start recording</strong>. No audio or video ever
          leaves this computer.
        </div>

        <div>
          <StepLabel step={1} label="RECORD LOCALLY" />

          {mode !== "voice" && (
            <div className="mb-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <video
                ref={liveVideoRef}
                muted
                playsInline
                aria-label="Live local recording preview"
                className="aspect-video w-full bg-[var(--surface-subtle)] object-contain"
              />
            </div>
          )}

          {mode !== "voice" && status === "idle" && (
            <label className="mb-4 flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={includeAudio}
                onChange={(e) => setIncludeAudio(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Include microphone audio</span>
            </label>
          )}

          {status === "idle" ? (
            <PrimaryButton onClick={() => void handleStart()}>Start recording</PrimaryButton>
          ) : (
            <div className="space-y-3">
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm"
              >
                <span className="font-semibold text-[var(--text)]">
                  {status === "paused" ? "Paused" : "Recording on your computer"}
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--accent-tint-text)]">
                  {formatElapsed(elapsed)}
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handlePauseToggle}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                >
                  {status === "paused" ? "Resume" : "Pause"}
                </button>
                <div className="flex-1">
                  <PrimaryButton onClick={handleStop}>Stop recording</PrimaryButton>
                </div>
              </div>
            </div>
          )}
        </div>

        {recording && playbackUrl && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              {mode === "voice" ? (
                <audio controls src={playbackUrl} className="w-full" />
              ) : (
                <video controls src={playbackUrl} className="aspect-video w-full rounded-xl" />
              )}
            </div>
            <ResultBar
              headline={`Recorded ${formatElapsed(Math.round(recording.durationSeconds))}`}
              detail={`${formatBytes(recording.bytes.byteLength)} (${recording.extension.toUpperCase()})`}
              actionLabel="Save recording"
              onAction={() => void saveOutputFile(recording.bytes, defaultName, recording.mimeType)}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
