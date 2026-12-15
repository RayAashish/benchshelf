import { useEffect, useRef, useState } from "react";
import { encodeRgbaToImageBytes } from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { formatBytes, saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

export function formatCameraErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  if (/denied|permission|notallowed/i.test(raw)) {
    return "Camera permission was denied. Allow access under System Settings → Privacy & Security → Camera, then click Start camera again.";
  }
  if (/notfound|no camera|requested device not found/i.test(raw)) {
    return "No camera was found on this computer. Check your USB or built-in webcam connection.";
  }
  return raw || "Could not access the camera on this computer.";
}

function View() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [mirror, setMirror] = useState(true);
  const [format, setFormat] = useState<"png" | "jpg">("jpg");
  const [error, setError] = useState<string | null>(null);
  const [capture, setCapture] = useState<{
    bytes: Uint8Array;
    width: number;
    height: number;
    previewUrl: string;
    format: "png" | "jpg";
  } | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (capture?.previewUrl) URL.revokeObjectURL(capture.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = async () => {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Camera capture is not supported in this window.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      stopCamera();
      setError(formatCameraErrorMessage(err));
    }
  };

  const handleCapture = async () => {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth || !vid.videoHeight) {
      setError("Camera feed is still warming up. Wait a moment and try again.");
      return;
    }
    setError(null);
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Canvas context unavailable.");
      return;
    }
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const bytes = await encodeRgbaToImageBytes(
      imgData.data,
      canvas.width,
      canvas.height,
      format,
      92
    );
    if (capture?.previewUrl) URL.revokeObjectURL(capture.previewUrl);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const previewUrl = URL.createObjectURL(
      new Blob([copy.buffer], { type: FORMAT_TO_MIME[format] })
    );
    setCapture({ bytes, width: canvas.width, height: canvas.height, previewUrl, format });
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-3">
          <StepLabel step={1} label="CAMERA PREVIEW" />
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`block aspect-video w-full bg-black/90 object-cover ${mirror ? "-scale-x-100" : ""} ${cameraActive ? "block" : "hidden"}`}
            />
            {!cameraActive && (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-sm text-[var(--muted)]">
                  Camera stays completely off until you click Start camera.
                </p>
                <button
                  type="button"
                  onClick={() => void handleStart()}
                  className="min-h-[44px] rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Start camera
                </button>
              </div>
            )}
          </div>
          {cameraActive && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={mirror}
                  onChange={(e) => setMirror(e.target.checked)}
                />
                Mirror preview
              </label>
              <button
                type="button"
                onClick={stopCamera}
                className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                Stop camera
              </button>
            </div>
          )}
        </div>

        <div>
          <StepLabel step={2} label="PHOTO FORMAT" />
          <SegmentedChoice<"jpg" | "png">
            ariaLabel="Output photo format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpg", label: "JPG (smaller photo)" },
              { value: "png", label: "PNG (lossless)" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleCapture()} disabled={!cameraActive}>
          Take photo
        </PrimaryButton>

        {capture && (
          <div className="space-y-4">
            <ResultBar
              headline="Snapshot captured"
              detail={`${capture.width} × ${capture.height} ${capture.format.toUpperCase()} · ${formatBytes(capture.bytes.byteLength)}`}
              actionLabel={`Save ${capture.format.toUpperCase()}`}
              onAction={() =>
                void saveOutputFile(
                  capture.bytes,
                  `webcam-photo.${capture.format}`,
                  FORMAT_TO_MIME[capture.format]
                )
              }
            />
            <img
              src={capture.previewUrl}
              alt="Captured webcam snapshot"
              className="w-full rounded-2xl border border-[var(--border)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "webcam-photo",
  name: "Webcam Photo",
  category: "images",
  description:
    "Snap a quick photo with your webcam and save locally — nothing records until you click.",
  status: "ready",
  keywords: ["webcam photo", "take selfie", "camera capture", "webcam snapshot"],
  guide: {
    whatItDoes:
      "Captures still snapshots from your built-in or USB camera directly in memory and saves only when you click Save.",
    steps: [
      "Click Start camera and allow macOS camera permission if asked.",
      "Toggle Mirror preview if text looks backwards, then click Take photo.",
      "Review the captured photo and click Save.",
    ],
    tips: [
      "Pair saved headshots with Passport Photo Maker or Remove Background immediately offline.",
    ],
    goodToKnow:
      "Your camera never activates automatically and switches off right away when you click Stop camera or leave this page.",
  },
  component: View,
};

export default tool;
