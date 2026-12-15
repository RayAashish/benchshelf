import { isTauri } from "../runtime/env";
import { readToolboxFileBytes, type ToolboxFile } from "../runtime/fileTypes";
import { decodeWavPcm16 } from "./audioSynthEngine";

export interface MediaInspectionReport {
  fileName: string;
  fileSize: number;
  container: string;
  durationSeconds?: number;
  bitrateKbps?: number;
  hasVideo: boolean;
  hasAudio: boolean;
  videoCodec?: string;
  width?: number;
  height?: number;
  fps?: number;
  audioCodec?: string;
  sampleRate?: number;
  channels?: string;
  metadata: Array<[string, string]>;
}

const MPEG_BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MPEG_RATES_V1 = [44100, 48000, 32000, 0];

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  if (offset + len > bytes.byteLength) return "";
  return String.fromCharCode(...bytes.subarray(offset, offset + len));
}

/**
 * Parses common audio and video container headers purely locally in TypeScript.
 * Used as an instant header fallback when Tauri `media_probe` is unavailable.
 */
export function inspectMediaBytes(fileName: string, bytes: Uint8Array): MediaInspectionReport {
  if (bytes.byteLength === 0) {
    throw new Error("That media file is empty.");
  }

  const head4 = readAscii(bytes, 0, 4);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // 1. WAV (RIFF / WAVE)
  if (head4 === "RIFF" && readAscii(bytes, 8, 4) === "WAVE") {
    try {
      const wav = decodeWavPcm16(bytes);
      return {
        fileName,
        fileSize: bytes.byteLength,
        container: "WAV (RIFF PCM)",
        durationSeconds: wav.durationSeconds,
        bitrateKbps: Math.round((wav.sampleRate * wav.channels * 16) / 1000),
        hasVideo: false,
        hasAudio: true,
        audioCodec: "pcm_s16le",
        sampleRate: wav.sampleRate,
        channels: wav.channels === 1 ? "mono" : `${wav.channels} channels`,
        metadata: [["Bits per sample", "16-bit"]],
      };
    } catch {
      return {
        fileName,
        fileSize: bytes.byteLength,
        container: "WAV (RIFF)",
        hasVideo: false,
        hasAudio: true,
        audioCodec: "PCM",
        metadata: [],
      };
    }
  }

  // 2. FLAC
  if (head4 === "fLaC" && bytes.byteLength >= 42) {
    const blockBytes = bytes.subarray(8, 42);
    const sr = (blockBytes[10] << 12) | (blockBytes[11] << 4) | (blockBytes[12] >> 4);
    const ch = ((blockBytes[12] >> 1) & 0x07) + 1;
    const totalSamplesHigh = blockBytes[13] & 0x0f;
    const totalSamplesLow =
      (blockBytes[14] << 24) | (blockBytes[15] << 16) | (blockBytes[16] << 8) | blockBytes[17];
    const totalSamples = totalSamplesHigh * 2 ** 32 + (totalSamplesLow >>> 0);
    return {
      fileName,
      fileSize: bytes.byteLength,
      container: "FLAC",
      durationSeconds: sr > 0 ? totalSamples / sr : undefined,
      hasVideo: false,
      hasAudio: true,
      audioCodec: "flac",
      sampleRate: sr || undefined,
      channels: ch === 1 ? "mono" : ch === 2 ? "stereo" : `${ch} channels`,
      metadata: [],
    };
  }

  // 3. MP3 (ID3 tag + first MPEG frame header)
  if (readAscii(bytes, 0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
    let offset = 0;
    if (readAscii(bytes, 0, 3) === "ID3" && bytes.byteLength >= 10) {
      const size =
        ((bytes[6] & 0x7f) << 21) |
        ((bytes[7] & 0x7f) << 14) |
        ((bytes[8] & 0x7f) << 7) |
        (bytes[9] & 0x7f);
      offset = Math.min(bytes.byteLength, 10 + size);
    }
    let bitrateKbps: number | undefined;
    let sampleRate: number | undefined;
    let channels: string | undefined;
    for (let i = offset; i + 4 <= bytes.byteLength; i += 1) {
      if (bytes[i] === 0xff && (bytes[i + 1] & 0xe0) === 0xe0) {
        const version = (bytes[i + 1] >> 3) & 0x03;
        const layer = (bytes[i + 1] >> 1) & 0x03;
        const brIdx = (bytes[i + 2] >> 4) & 0x0f;
        const srIdx = (bytes[i + 2] >> 2) & 0x03;
        const chMode = (bytes[i + 3] >> 6) & 0x03;
        if (version === 3 && layer === 1 && MPEG_BITRATES_V1_L3[brIdx] > 0) {
          bitrateKbps = MPEG_BITRATES_V1_L3[brIdx];
          sampleRate = MPEG_RATES_V1[srIdx] || 44100;
          channels = chMode === 3 ? "mono" : "stereo";
          break;
        }
      }
    }
    const estDuration =
      bitrateKbps && bitrateKbps > 0
        ? Math.max(0.1, ((bytes.byteLength - offset) * 8) / (bitrateKbps * 1000))
        : undefined;
    return {
      fileName,
      fileSize: bytes.byteLength,
      container: "MP3",
      durationSeconds: estDuration,
      bitrateKbps,
      hasVideo: false,
      hasAudio: true,
      audioCodec: "mp3",
      sampleRate: sampleRate ?? 44100,
      channels: channels ?? "stereo",
      metadata: [],
    };
  }

  // 4. MP4 / MOV / M4A (`ftyp` ISO Base Media)
  if (readAscii(bytes, 4, 4) === "ftyp") {
    const brand = readAscii(bytes, 8, 4).trim();
    const isAudioOnly = brand === "M4A" || fileName.toLowerCase().endsWith(".m4a");
    let durationSeconds: number | undefined;
    let width: number | undefined;
    let height: number | undefined;

    // Scan top-level and `moov` children for `mvhd` & `tkhd`
    for (let i = 0; i + 32 < bytes.byteLength; i += 1) {
      if (readAscii(bytes, i, 4) === "mvhd" && i >= 4) {
        const version = bytes[i + 4];
        if (version === 0 && i + 24 < bytes.byteLength) {
          const timescale = view.getUint32(i + 16, false);
          const dur = view.getUint32(i + 20, false);
          if (timescale > 0) durationSeconds = dur / timescale;
        }
      } else if (readAscii(bytes, i, 4) === "tkhd" && i + 88 < bytes.byteLength && !isAudioOnly) {
        const version = bytes[i + 4];
        const wOff = version === 1 ? i + 92 : i + 80;
        if (wOff + 8 <= bytes.byteLength) {
          const w = view.getUint32(wOff, false) >> 16;
          const h = view.getUint32(wOff + 4, false) >> 16;
          if (w > 0 && h > 0 && w <= 8192 && h <= 8192) {
            width = w;
            height = h;
          }
        }
      }
    }

    const bitrateKbps =
      durationSeconds && durationSeconds > 0
        ? Math.round((bytes.byteLength * 8) / (durationSeconds * 1000))
        : undefined;

    return {
      fileName,
      fileSize: bytes.byteLength,
      container: isAudioOnly ? "M4A Audio" : `MP4 / MOV (${brand || "isom"})`,
      durationSeconds,
      bitrateKbps,
      hasVideo: !isAudioOnly,
      hasAudio: true,
      videoCodec: isAudioOnly ? undefined : "h264",
      width,
      height,
      audioCodec: "aac",
      sampleRate: 44100,
      metadata: [["Brand", brand || "isom"]],
    };
  }

  // 5. OGG / WebM / MKV / AVI signatures
  if (head4 === "OggS") {
    return {
      fileName,
      fileSize: bytes.byteLength,
      container: "OGG Audio",
      hasVideo: false,
      hasAudio: true,
      audioCodec: "vorbis / opus",
      metadata: [],
    };
  }

  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    const isWebm = new TextDecoder("latin1").decode(bytes.subarray(0, 64)).includes("webm");
    return {
      fileName,
      fileSize: bytes.byteLength,
      container: isWebm ? "WebM" : "Matroska (MKV)",
      hasVideo: true,
      hasAudio: true,
      videoCodec: isWebm ? "vp8 / vp9" : "h264",
      audioCodec: isWebm ? "opus / vorbis" : "aac",
      metadata: [],
    };
  }

  throw new Error("That file does not look like a supported audio or video file.");
}

/**
 * Inspects a media file via bundled `ffmpeg` in Tauri desktop mode, or pure header parsing in browser/test mode.
 */
export async function inspectMediaFile(file: ToolboxFile): Promise<MediaInspectionReport> {
  if (file.size <= 0) {
    throw new Error("That media file is empty.");
  }

  if (isTauri() && file.nativePath) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{
      fileSize: number;
      formatSummary: string;
      durationSeconds?: number | null;
      bitrateKbps?: number | null;
      hasVideo: boolean;
      hasAudio: boolean;
      videoCodec?: string | null;
      width?: number | null;
      height?: number | null;
      fps?: number | null;
      audioCodec?: string | null;
      sampleRate?: number | null;
      channels?: string | null;
      metadata: Array<[string, string]>;
    }>("media_probe", { path: file.nativePath });
    return {
      fileName: file.name,
      fileSize: res.fileSize,
      container: res.formatSummary,
      durationSeconds: res.durationSeconds ?? undefined,
      bitrateKbps: res.bitrateKbps ?? undefined,
      hasVideo: res.hasVideo,
      hasAudio: res.hasAudio,
      videoCodec: res.videoCodec ?? undefined,
      width: res.width ?? undefined,
      height: res.height ?? undefined,
      fps: res.fps ?? undefined,
      audioCodec: res.audioCodec ?? undefined,
      sampleRate: res.sampleRate ?? undefined,
      channels: res.channels ?? undefined,
      metadata: res.metadata,
    };
  }

  const bytes = await readToolboxFileBytes(file);
  return inspectMediaBytes(file.name, bytes);
}
