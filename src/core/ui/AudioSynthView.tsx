import { useEffect, useId, useMemo, useState } from "react";
import {
  generateBinauralBeatsWav,
  generateDtmfWav,
  generateFrequencySweepWav,
} from "../engines/audioSynthEngine";
import { formatBytes, saveOutputFile } from "../runtime/fileTypes";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice, type SegmentedOption } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

interface AudioSynthViewProps {
  toolId: string;
  title: string;
  description: string;
  mode: "binaural" | "dtmf" | "sweep";
}

const BINAURAL_PRESETS: SegmentedOption<"theta" | "alpha" | "beta">[] = [
  { value: "theta", label: "Theta (6 Hz)" },
  { value: "alpha", label: "Alpha (10 Hz)" },
  { value: "beta", label: "Beta (18 Hz)" },
];

const SWEEP_CURVES: SegmentedOption<"logarithmic" | "linear">[] = [
  { value: "logarithmic", label: "Logarithmic" },
  { value: "linear", label: "Linear" },
];

/**
 * Shared local audio synthesizer view generating real WAV PCM-16 files offline.
 */
export function AudioSynthView({ toolId, title, description, mode }: AudioSynthViewProps) {
  const [carrierHz, setCarrierHz] = useState(200);
  const [beatHz, setBeatHz] = useState(10);
  const [binauralPreset, setBinauralPreset] = useState<"theta" | "alpha" | "beta">("alpha");
  const [digits, setDigits] = useState("1234567890*#");
  const [toneMs, setToneMs] = useState(140);
  const [startHz, setStartHz] = useState(80);
  const [endHz, setEndHz] = useState(4000);
  const [curve, setCurve] = useState<"logarithmic" | "linear">("logarithmic");
  const [durationSeconds, setDurationSeconds] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [wavBytes, setWavBytes] = useState<Uint8Array | null>(null);
  const [summaryDetail, setSummaryDetail] = useState("");

  const carrierId = useId();
  const beatId = useId();
  const durId = useId();
  const digitsId = useId();
  const toneMsId = useId();
  const startHzId = useId();
  const endHzId = useId();

  const audioUrl = useMemo(() => {
    if (!wavBytes) return null;
    const copy = new Uint8Array(wavBytes);
    return URL.createObjectURL(new Blob([copy.buffer], { type: "audio/wav" }));
  }, [wavBytes]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleGenerate = () => {
    setError(null);
    try {
      if (mode === "binaural") {
        const res = generateBinauralBeatsWav({ carrierHz, beatHz, durationSeconds });
        setWavBytes(res.bytes);
        setSummaryDetail(
          `Stereo WAV · ${res.leftHz.toFixed(1)} Hz left / ${res.rightHz.toFixed(1)} Hz right`
        );
      } else if (mode === "dtmf") {
        const res = generateDtmfWav({ digits, toneMs });
        setWavBytes(res.bytes);
        setSummaryDetail(
          `Dialed "${res.normalizedDigits}" (${res.durationSeconds.toFixed(2)}s WAV)`
        );
      } else {
        const res = generateFrequencySweepWav({
          startHz,
          endHz,
          durationSeconds,
          curve,
        });
        setWavBytes(res.bytes);
        setSummaryDetail(`${startHz} Hz to ${endHz} Hz (${curve}, ${durationSeconds}s)`);
      }
    } catch (err) {
      setWavBytes(null);
      setError(err instanceof Error ? err.message : "Could not generate audio.");
    }
  };

  const applyExample = () => {
    setError(null);
    setWavBytes(null);
    if (mode === "binaural") {
      setBinauralPreset("alpha");
      setCarrierHz(200);
      setBeatHz(10);
      setDurationSeconds(10);
    } else if (mode === "dtmf") {
      setDigits("8675309#");
      setToneMs(150);
    } else {
      setStartHz(50);
      setEndHz(8000);
      setCurve("logarithmic");
      setDurationSeconds(4);
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="CONFIGURE SOUND"
            rightSlot={
              <button
                type="button"
                onClick={applyExample}
                className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[var(--accent-tint-text)] hover:bg-[var(--accent-tint)]"
              >
                Try an example
              </button>
            }
          />

          {mode === "binaural" && (
            <div className="space-y-4">
              <SegmentedChoice
                ariaLabel="Wave band preset"
                options={BINAURAL_PRESETS}
                value={binauralPreset}
                onChange={(val) => {
                  setBinauralPreset(val);
                  setBeatHz(val === "theta" ? 6 : val === "alpha" ? 10 : 18);
                }}
              />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor={carrierId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Carrier (Hz)
                  </label>
                  <input
                    id={carrierId}
                    type="number"
                    min={40}
                    max={1200}
                    value={carrierHz}
                    onChange={(e) => setCarrierHz(Number(e.target.value) || 200)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label htmlFor={beatId} className="block text-xs font-medium text-[var(--muted)]">
                    Beat (Hz)
                  </label>
                  <input
                    id={beatId}
                    type="number"
                    min={0.5}
                    max={40}
                    step={0.5}
                    value={beatHz}
                    onChange={(e) => setBeatHz(Number(e.target.value) || 10)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label htmlFor={durId} className="block text-xs font-medium text-[var(--muted)]">
                    Duration (s)
                  </label>
                  <input
                    id={durId}
                    type="number"
                    min={1}
                    max={600}
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value) || 5)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
              </div>
            </div>
          )}

          {mode === "dtmf" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor={digitsId} className="block text-xs font-medium text-[var(--muted)]">
                  Dial sequence (0-9, *, #, A-D)
                </label>
                <input
                  id={digitsId}
                  type="text"
                  value={digits}
                  onChange={(e) => setDigits(e.target.value)}
                  placeholder="e.g. 5550199#"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm font-mono text-[var(--text)]"
                />
              </div>
              <div>
                <label htmlFor={toneMsId} className="block text-xs font-medium text-[var(--muted)]">
                  Tone length (ms)
                </label>
                <input
                  id={toneMsId}
                  type="number"
                  min={40}
                  max={1000}
                  value={toneMs}
                  onChange={(e) => setToneMs(Number(e.target.value) || 140)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </div>
            </div>
          )}

          {mode === "sweep" && (
            <div className="space-y-4">
              <SegmentedChoice
                ariaLabel="Sweep scale"
                options={SWEEP_CURVES}
                value={curve}
                onChange={setCurve}
              />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor={startHzId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    Start (Hz)
                  </label>
                  <input
                    id={startHzId}
                    type="number"
                    min={20}
                    max={20000}
                    value={startHz}
                    onChange={(e) => setStartHz(Number(e.target.value) || 80)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={endHzId}
                    className="block text-xs font-medium text-[var(--muted)]"
                  >
                    End (Hz)
                  </label>
                  <input
                    id={endHzId}
                    type="number"
                    min={20}
                    max={20000}
                    value={endHz}
                    onChange={(e) => setEndHz(Number(e.target.value) || 4000)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label htmlFor={durId} className="block text-xs font-medium text-[var(--muted)]">
                    Duration (s)
                  </label>
                  <input
                    id={durId}
                    type="number"
                    min={0.5}
                    max={120}
                    step={0.5}
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value) || 5)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <PrimaryButton onClick={handleGenerate}>Generate WAV audio</PrimaryButton>

        {wavBytes && (
          <div className="space-y-4">
            {audioUrl && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <audio controls src={audioUrl} className="w-full" />
              </div>
            )}
            <ResultBar
              headline={`Done. Generated ${formatBytes(wavBytes.byteLength)} WAV`}
              detail={summaryDetail}
              actionLabel="Save WAV"
              onAction={() => void saveOutputFile(wavBytes, `${toolId}.wav`, "audio/wav")}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
