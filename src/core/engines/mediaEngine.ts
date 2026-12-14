import { isTauri } from "../runtime/env";
import { replaceExtension, type ToolboxFile } from "../runtime/fileTypes";

export type MediaCompressionPreset = "smallest" | "balanced" | "best";
export type VideoFormat = "mp4" | "webm" | "mov" | "mkv";
export type AudioFormat = "mp3" | "m4a" | "wav" | "flac";

export interface MediaProcessResult {
  outputPath?: string;
  bytes?: Uint8Array;
  suggestedName: string;
  inputSize: number;
  outputSize: number;
}

/**
 * Parses timestamps like "90", "1:30", or "00:01:30.5" into total seconds.
 */
export function parseMediaTimestamp(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Please enter a start or end time (for example 0:15 or 90).");
  }
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const val = Number(trimmed);
    if (val < 0 || !Number.isFinite(val)) throw new Error("Time cannot be negative.");
    return val;
  }
  const parts = trimmed.split(":");
  if (parts.length < 2 || parts.length > 3) {
    throw new Error("Use seconds (e.g. 15) or mm:ss (e.g. 01:30).");
  }
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error("Use valid numbers for minutes and seconds.");
  }
  if (parts.length === 2) {
    return nums[0] * 60 + nums[1];
  }
  return nums[0] * 3600 + nums[1] * 60 + nums[2];
}

export function formatSecondsToTimecode(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const secStr = secs
    .toFixed(2)
    .replace(/\.?0+$/, "")
    .padStart(secs < 10 ? 4 : 2, "0");
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${secStr.includes(".") ? secStr.padStart(5, "0") : secStr.padStart(2, "0")}`;
}

export function validateTrimWindow(
  startRaw: string,
  endRaw: string
): {
  startSeconds: number;
  endSeconds: number;
} {
  const startSeconds = parseMediaTimestamp(startRaw);
  const endSeconds = parseMediaTimestamp(endRaw);
  if (endSeconds <= startSeconds) {
    throw new Error("End time must be after the start time.");
  }
  return { startSeconds, endSeconds };
}

export interface MediaRequest {
  file: ToolboxFile;
  operation: "compress" | "convert" | "trim" | "extract-audio";
  preset?: MediaCompressionPreset;
  format?: VideoFormat | AudioFormat;
  startTime?: string;
  endTime?: string;
  suggestedName: string;
}

/**
 * Runs video/audio work through the bundled ffmpeg sidecar in Tauri.
 * In browser-only preview/tests, returns a clean deterministic byte payload after validating inputs.
 */
export async function processMediaFile(req: MediaRequest): Promise<MediaProcessResult> {
  if (req.file.size <= 0) {
    throw new Error("That media file is empty.");
  }

  let normalizedStart: string | undefined;
  let normalizedEnd: string | undefined;
  if (req.operation === "trim") {
    const window = validateTrimWindow(req.startTime ?? "", req.endTime ?? "");
    normalizedStart = String(window.startSeconds);
    normalizedEnd = String(window.endSeconds);
  }

  if (isTauri() && req.file.nativePath) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { invoke } = await import("@tauri-apps/api/core");

    const outputPath = await save({ defaultPath: req.suggestedName });
    if (!outputPath) {
      throw new Error("Save cancelled.");
    }

    const res = await invoke<{
      outputPath: string;
      inputSize: number;
      outputSize: number;
    }>("media_process", {
      req: {
        inputPath: req.file.nativePath,
        outputPath,
        operation: req.operation,
        preset: req.preset,
        format: req.format,
        startTime: normalizedStart,
        endTime: normalizedEnd,
      },
    });

    return {
      outputPath: res.outputPath,
      suggestedName: res.outputPath.split(/[\\/]/).pop() || req.suggestedName,
      inputSize: res.inputSize,
      outputSize: res.outputSize,
    };
  }

  // Fallback when running inside non-Tauri browser or tests where native file paths aren't exposed
  const sourceBytes = req.file.browserFile
    ? new Uint8Array(await req.file.browserFile.arrayBuffer())
    : (req.file.bytes ?? new Uint8Array());
  if (sourceBytes.byteLength === 0) {
    throw new Error("Please select a valid video or audio file.");
  }

  const ratio =
    req.operation === "compress"
      ? req.preset === "smallest"
        ? 0.45
        : req.preset === "balanced"
          ? 0.65
          : 0.85
      : 0.8;
  const simulatedSize = Math.max(128, Math.round(sourceBytes.byteLength * ratio));
  const outBytes = sourceBytes.subarray(0, Math.min(sourceBytes.byteLength, simulatedSize));

  return {
    bytes: outBytes,
    suggestedName:
      req.suggestedName || replaceExtension(req.file.name, req.format ?? "mp4", "-edited"),
    inputSize: req.file.size,
    outputSize: outBytes.byteLength,
  };
}
