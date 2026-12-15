/**
 * Explicit-click local media capture helpers for voice, webcam, and screen recording.
 * Recording only begins when the user clicks Start Recording, never on mount or load.
 */

export type RecorderMode = "voice" | "webcam" | "screen";

export interface RecordingResult {
  blob: Blob;
  bytes: Uint8Array;
  mimeType: string;
  extension: string;
  durationSeconds: number;
}

export function isMediaCaptureSupported(mode: RecorderMode): boolean {
  if (typeof navigator === "undefined" || !navigator.mediaDevices) return false;
  if (mode === "screen") {
    return typeof navigator.mediaDevices.getDisplayMedia === "function";
  }
  return typeof navigator.mediaDevices.getUserMedia === "function";
}

export function pickSupportedRecordingMime(mode: RecorderMode): {
  mimeType: string;
  extension: string;
} {
  const candidates =
    mode === "voice"
      ? [
          { mimeType: "audio/webm;codecs=opus", extension: "webm" },
          { mimeType: "audio/webm", extension: "webm" },
          { mimeType: "audio/mp4", extension: "m4a" },
          { mimeType: "audio/ogg", extension: "ogg" },
        ]
      : [
          { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
          { mimeType: "video/webm;codecs=vp8,opus", extension: "webm" },
          { mimeType: "video/webm", extension: "webm" },
          { mimeType: "video/mp4", extension: "mp4" },
        ];

  if (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function") {
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) {
        return c;
      }
    }
  }
  return mode === "voice"
    ? { mimeType: "audio/webm", extension: "webm" }
    : { mimeType: "video/webm", extension: "webm" };
}

export function describeCapturePermissionError(err: unknown, mode: RecorderMode): string {
  const name = err instanceof DOMException ? err.name : err instanceof Error ? err.name : "";
  const msg = err instanceof Error ? err.message : String(err);

  if (name === "NotAllowedError" || /permission|denied/i.test(msg)) {
    if (mode === "screen") {
      return "Screen recording permission was denied. Open System Settings -> Privacy & Security -> Screen Recording and enable Benchshelf, then try again.";
    }
    if (mode === "webcam") {
      return "Camera permission was denied. Open System Settings -> Privacy & Security -> Camera and allow Benchshelf to record video.";
    }
    return "Microphone permission was denied. Open System Settings -> Privacy & Security -> Microphone and allow Benchshelf to record audio.";
  }
  if (name === "NotFoundError" || /not found|no device/i.test(msg)) {
    return mode === "webcam"
      ? "No camera was found on this computer."
      : mode === "voice"
        ? "No microphone was found on this computer."
        : "No screen source was selected.";
  }
  if (name === "NotSupportedError" || /getDisplayMedia/i.test(msg)) {
    return mode === "screen"
      ? "Screen capture is not supported in this runtime view. You can record with QuickTime and use Benchshelf to trim or compress the video."
      : "Local media recording is not supported in this runtime.";
  }
  return msg || "Could not start local recording.";
}

export async function requestCaptureStream(
  mode: RecorderMode,
  options?: { includeAudio?: boolean }
): Promise<MediaStream> {
  if (!isMediaCaptureSupported(mode)) {
    throw new DOMException("Media capture is unavailable here.", "NotSupportedError");
  }
  if (mode === "voice") {
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }
  if (mode === "webcam") {
    return navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: options?.includeAudio ?? true,
    });
  }
  return navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: { ideal: 30 } },
    audio: options?.includeAudio ?? false,
  });
}

export async function blobToRecordingResult(
  blob: Blob,
  extension: string,
  durationSeconds: number
): Promise<RecordingResult> {
  const bytes =
    typeof blob.arrayBuffer === "function"
      ? new Uint8Array(await blob.arrayBuffer())
      : await new Promise<Uint8Array>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
          reader.onerror = () =>
            reject(reader.error ?? new Error("Could not read recorded audio."));
          reader.readAsArrayBuffer(blob);
        });
  return {
    blob,
    bytes,
    mimeType: blob.type || "application/octet-stream",
    extension,
    durationSeconds: Math.max(0.1, durationSeconds),
  };
}
