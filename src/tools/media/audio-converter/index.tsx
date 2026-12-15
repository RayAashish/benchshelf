import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-convert"
      accept={tool.accepts ?? []}
      step2Label="OUTPUT FORMAT"
      actionLabel="Convert audio"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "m4a", label: "M4A" },
        { value: "flac", label: "FLAC" },
        { value: "ogg", label: "OGG" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-converted"
      buildRequestOverrides={(preset) => ({
        format: preset as "mp3" | "wav" | "m4a" | "flac" | "ogg",
      })}
    />
  );
}

export const tool: Tool = {
  id: "audio-converter",
  name: "Audio Converter",
  category: "media",
  description: "Convert audio files between MP3, WAV, M4A, FLAC, and OGG on your computer.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["audio converter", "mp3 to wav", "wav to mp3", "m4a to mp3", "flac converter"],
  guide: {
    whatItDoes: "Converts an audio track into MP3, WAV, M4A, FLAC, or OGG locally.",
    steps: [
      "Choose or drop your audio file.",
      "Pick the output format you need.",
      "Click Convert audio and save your new file.",
    ],
    tips: [
      "Pick MP3 or M4A for small files and easy sharing.",
      "Pick WAV or FLAC when you want uncompressed or lossless studio audio.",
    ],
    goodToKnow:
      "Runs through Benchshelf's bundled ffmpeg binary offline without uploading anything.",
  },
  component: ToolView,
};
