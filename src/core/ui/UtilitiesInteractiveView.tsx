import { useEffect, useId, useRef, useState } from "react";
import {
  decodeQrFromImageBytes,
  encodeCode39Svg,
  encodeEan13Svg,
  encodeUpcASvg,
  generateVcardQrSvg,
  generateWifiQrSvg,
} from "../engines/barcodeQrEngine";
import {
  generateNoiseWav,
  generateRandomColors,
  generateRandomNames,
  generateRandomNumbers,
  generateToneWav,
  type NoiseColor,
  pickRandomItems,
  rollDice,
  type ToneWave,
} from "../engines/utilitiesInteractiveEngine";
import { evaluateScientificExpression } from "../engines/utilitiesMathEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export type UtilitiesInteractiveKind =
  | "scientific-calculator"
  | "barcode-generator"
  | "ean-barcode"
  | "upc-barcode"
  | "wifi-qr"
  | "vcard-qr"
  | "qr-scanner"
  | "dice-roller"
  | "random-number"
  | "random-name"
  | "random-color"
  | "random-picker"
  | "countdown-timer"
  | "pomodoro-timer"
  | "stopwatch"
  | "metronome"
  | "tone-generator"
  | "noise-generator";

function formatClockMs(ms: number): string {
  const safe = Math.max(0, ms);
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const tenths = Math.floor((safe % 1000) / 100);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export function UtilitiesInteractiveView({
  toolId,
  title,
  description,
}: {
  toolId: UtilitiesInteractiveKind;
  title: string;
  description: string;
}) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const uid = useId();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Scientific calc
  const [expr, setExpr] = useState("sqrt(144) + 3 * pi");

  // Barcodes & QRs
  const [barInput, setBarInput] = useState(
    toolId === "ean-barcode"
      ? "590123412345"
      : toolId === "upc-barcode"
        ? "03600029145"
        : "BENCH-2026"
  );
  const [ssid, setSsid] = useState("HomeNetwork");
  const [wifiPass, setWifiPass] = useState("my-secret-pass");
  const [wifiSec, setWifiSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [firstName, setFirstName] = useState("Jordan");
  const [lastName, setLastName] = useState("Patel");
  const [vcPhone, setVcPhone] = useState("+1 555-0148");
  const [vcEmail, setVcEmail] = useState("jordan@example.com");
  const [vcOrg, setVcOrg] = useState("Northwind Studio");
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [qrPng, setQrPng] = useState<Uint8Array | null>(null);
  const [scannedText, setScannedText] = useState<string | null>(null);

  // Randomizers
  const [diceSides, setDiceSides] = useState("6");
  const [diceCount, setDiceCount] = useState(2);
  const [diceResult, setDiceResult] = useState<{
    rolls: number[];
    total: number;
    isCoinFlip: boolean;
  } | null>(null);
  const [rndMin, setRndMin] = useState(1);
  const [rndMax, setRndMax] = useState(100);
  const [rndCount, setRndCount] = useState(5);
  const [rndList, setRndList] = useState(
    "Walk in the park\nRead 20 pages\nSketch ideas\nClean desk"
  );
  const [rndOutput, setRndOutput] = useState<string>("");
  const [rndColors, setRndColors] = useState(() => generateRandomColors(5));

  // Timers & Metronome
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [remainingMs, setRemainingMs] = useState(300_000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [pomoPhase, setPomoPhase] = useState<"focus" | "break">("focus");
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const [bpm, setBpm] = useState(100);
  const [metroRunning, setMetroRunning] = useState(false);
  const [metroBeat, setMetroBeat] = useState(0);

  // Audio synths
  const [toneFreq, setToneFreq] = useState(440);
  const [toneWave, setToneWave] = useState<ToneWave>("sine");
  const [noiseColor, setNoiseColor] = useState<NoiseColor>("pink");
  const [wavBytes, setWavBytes] = useState<Uint8Array | null>(null);
  const audioRef = useRef<{ ctx: AudioContext; osc?: OscillatorNode } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setQrSvg(null);
    setQrPng(null);
    setScannedText(null);
    setWavBytes(null);
    setCopied(false);
    setTimerRunning(false);
    setSwRunning(false);
    setMetroRunning(false);
    if (toolId === "ean-barcode") setBarInput("590123412345");
    else if (toolId === "upc-barcode") setBarInput("03600029145");
    else if (toolId === "barcode-generator") setBarInput("BENCH-2026");
    else if (toolId === "countdown-timer") setRemainingMs(5 * 60_000);
    else if (toolId === "pomodoro-timer") {
      setPomoPhase("focus");
      setRemainingMs(25 * 60_000);
    }
    if (audioRef.current) {
      try {
        audioRef.current.osc?.stop();
        void audioRef.current.ctx.close();
      } catch {
        /* ignore */
      }
      audioRef.current = null;
    }
  }, [toolId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setRemainingMs((ms) => {
        if (ms <= 200) {
          setTimerRunning(false);
          return 0;
        }
        return ms - 200;
      });
    }, 200);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!swRunning) return;
    const id = setInterval(() => setSwElapsedMs((ms) => ms + 100), 100);
    return () => clearInterval(id);
  }, [swRunning]);

  useEffect(() => {
    if (!metroRunning) return;
    const intervalMs = Math.max(200, Math.round(60000 / Math.max(30, Math.min(240, bpm))));
    const id = setInterval(() => setMetroBeat((b) => (b + 1) % 4), intervalMs);
    return () => clearInterval(id);
  }, [metroRunning, bpm]);

  // 1. Scientific Calculator
  if (toolId === "scientific-calculator") {
    let sciVal: number | null = null;
    let sciErr: string | null = null;
    try {
      sciVal = evaluateScientificExpression(expr);
    } catch (e) {
      sciErr = e instanceof Error ? e.message : "Invalid math expression";
    }
    const keys = [
      "7",
      "8",
      "9",
      "/",
      "4",
      "5",
      "6",
      "*",
      "1",
      "2",
      "3",
      "-",
      "0",
      ".",
      "^",
      "+",
      "(",
      ")",
      "sqrt(",
      "pi",
    ];
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={sciErr}>
        <div className="space-y-4">
          <StepLabel step={1} label="EXPRESSION" />
          <input
            aria-label="Math expression"
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] px-4 font-mono text-base text-[var(--text)]"
          />
          <div className="grid grid-cols-4 gap-2">
            {keys.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setExpr((prev) => `${prev}${k}`)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono text-sm font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                {k}
              </button>
            ))}
          </div>
          {sciVal !== null && (
            <ResultBar
              headline={`Result: ${sciVal}`}
              actionLabel={copied ? "Copied!" : "Copy"}
              onAction={() =>
                navigator.clipboard
                  .writeText(String(sciVal))
                  .then(() => setCopied(true))
                  .catch(() => {})
              }
            />
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Calculated locally without eval or network calls.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 2. Barcodes (Code 39, EAN-13, UPC-A)
  if (toolId === "barcode-generator" || toolId === "ean-barcode" || toolId === "upc-barcode") {
    let out: { code: string; svg: string } | null = null;
    let barErr: string | null = null;
    try {
      out =
        toolId === "ean-barcode"
          ? encodeEan13Svg(barInput)
          : toolId === "upc-barcode"
            ? encodeUpcASvg(barInput)
            : encodeCode39Svg(barInput);
    } catch (e) {
      barErr = e instanceof Error ? e.message : "Invalid barcode input";
    }
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={barErr}>
        <div className="space-y-6">
          <div>
            <StepLabel step={1} label="BARCODE DIGITS OR CODE" />
            <input
              aria-label="Barcode value"
              type="text"
              value={barInput}
              onChange={(e) => setBarInput(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 font-mono text-sm text-[var(--text)]"
            />
          </div>
          {out && (
            <>
              <div className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-white p-6">
                <img
                  src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(out.svg)}`}
                  alt={`Barcode ${out.code}`}
                  className="max-w-full"
                />
              </div>
              <ResultBar
                headline={`Valid code: ${out.code}`}
                actionLabel="Save SVG"
                onAction={() =>
                  saveOutputFile(out.svg, `${toolId}-${out.code}.svg`, "image/svg+xml")
                }
              />
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Generated cleanly as vector SVG on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 3. Wi-Fi & vCard QR Generators
  if (toolId === "wifi-qr" || toolId === "vcard-qr") {
    const handleGenQr = async () => {
      setError(null);
      try {
        const res =
          toolId === "wifi-qr"
            ? await generateWifiQrSvg({ ssid, password: wifiPass, security: wifiSec })
            : await generateVcardQrSvg({
                firstName,
                lastName,
                phone: vcPhone,
                email: vcEmail,
                org: vcOrg,
              });
        setQrSvg(res.svg);
        setQrPng(res.pngBytes);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not generate QR code.");
      }
    };
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel
            step={1}
            label={toolId === "wifi-qr" ? "WI-FI NETWORK DETAILS" : "CONTACT DETAILS"}
          />
          {toolId === "wifi-qr" ? (
            <div className="space-y-3">
              <label className="block text-xs text-[var(--muted)]">
                <span>Network name (SSID)</span>
                <input
                  type="text"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="block text-xs text-[var(--muted)]">
                <span>Password</span>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <SegmentedChoice
                ariaLabel="Security type"
                value={wifiSec}
                onChange={(v) => setWifiSec(v as typeof wifiSec)}
                options={[
                  { value: "WPA", label: "WPA / WPA2" },
                  { value: "WEP", label: "WEP" },
                  { value: "nopass", label: "Open (none)" },
                ]}
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-[var(--muted)]">
                <span>First name</span>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>Last name</span>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>Phone</span>
                <input
                  type="text"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>Email</span>
                <input
                  type="text"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="col-span-2 text-xs text-[var(--muted)]">
                <span>Company / Studio</span>
                <input
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
            </div>
          )}
          <PrimaryButton onClick={() => void handleGenQr()}>Generate QR code</PrimaryButton>
          {qrSvg && qrPng && (
            <>
              <div className="flex justify-center rounded-2xl border border-[var(--border)] bg-white p-6">
                <img
                  src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`}
                  alt="Generated QR code"
                  className="h-56 w-56"
                />
              </div>
              <ResultBar
                headline="QR code ready"
                actionLabel="Save PNG"
                onAction={() => saveOutputFile(qrPng, `${toolId}.png`, "image/png")}
                secondaryActionLabel="Save SVG"
                onSecondaryAction={() => saveOutputFile(qrSvg, `${toolId}.svg`, "image/svg+xml")}
              />
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Your details stay on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 4. QR Scanner
  if (toolId === "qr-scanner") {
    const handleScan = async (picked: ToolboxFile) => {
      setFile(picked);
      setError(null);
      setScannedText(null);
      try {
        const bytes = await readToolboxFileBytes(picked);
        const decoded = await decodeQrFromImageBytes(bytes, picked.type || "image/png");
        setScannedText(decoded);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not read a QR code from that image.");
      }
    };
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel step={1} label="YOUR QR CODE IMAGE" />
          {file ? (
            <FileCard
              file={file}
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              onReplace={(f) => void handleScan(f)}
            />
          ) : (
            <DropZone
              multiple={false}
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              onFilesSelected={(list) => list[0] && void handleScan(list[0])}
            />
          )}
          {scannedText && (
            <>
              <pre className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-sm text-[var(--text)] whitespace-pre-wrap break-all">
                {scannedText}
              </pre>
              <ResultBar
                headline="QR code decoded"
                actionLabel={copied ? "Copied!" : "Copy text"}
                onAction={() =>
                  navigator.clipboard
                    .writeText(scannedText)
                    .then(() => setCopied(true))
                    .catch(() => {})
                }
              />
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Scanned locally on this computer; links are never opened automatically.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 5. Timers & Stopwatch & Metronome
  if (
    toolId === "countdown-timer" ||
    toolId === "pomodoro-timer" ||
    toolId === "stopwatch" ||
    toolId === "metronome"
  ) {
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-6">
          {toolId === "metronome" ? (
            <>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center space-y-4">
                <div className="text-4xl font-bold text-[var(--text)]">{bpm} BPM</div>
                <div className="flex justify-center gap-3">
                  {[0, 1, 2, 3].map((dot) => (
                    <span
                      key={dot}
                      className={`h-4 w-4 rounded-full border border-[var(--border)] ${metroRunning && metroBeat === dot ? "bg-[var(--accent)]" : "bg-[var(--surface-subtle)]"}`}
                    />
                  ))}
                </div>
                <input
                  aria-label="Tempo BPM"
                  type="range"
                  min={40}
                  max={220}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
              <PrimaryButton onClick={() => setMetroRunning((v) => !v)}>
                {metroRunning ? "Stop metronome" : "Start metronome"}
              </PrimaryButton>
            </>
          ) : toolId === "stopwatch" ? (
            <>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                <div className="font-mono text-5xl font-bold text-[var(--text)]">
                  {formatClockMs(swElapsedMs)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <PrimaryButton onClick={() => setSwRunning((v) => !v)}>
                  {swRunning ? "Pause" : "Start"}
                </PrimaryButton>
                <button
                  type="button"
                  onClick={() => setLaps((prev) => [swElapsedMs, ...prev])}
                  className="min-h-[48px] rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)]"
                >
                  Lap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwRunning(false);
                    setSwElapsedMs(0);
                    setLaps([]);
                  }}
                  className="min-h-[48px] rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)]"
                >
                  Reset
                </button>
              </div>
              {laps.length > 0 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]">
                  {laps.map((l, idx) => (
                    <div key={idx}>
                      Lap {laps.length - idx}: {formatClockMs(l)}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {toolId === "pomodoro-timer" && (
                <SegmentedChoice
                  ariaLabel="Pomodoro session"
                  value={pomoPhase}
                  onChange={(v) => {
                    const p = v as "focus" | "break";
                    setTimerRunning(false);
                    setPomoPhase(p);
                    setRemainingMs((p === "focus" ? 25 : 5) * 60_000);
                  }}
                  options={[
                    { value: "focus", label: "Focus (25 min)" },
                    { value: "break", label: "Break (5 min)" },
                  ]}
                />
              )}
              {toolId === "countdown-timer" && (
                <div className="flex items-center gap-3">
                  <label htmlFor={`${uid}-mins`} className="text-xs text-[var(--muted)]">
                    Minutes
                  </label>
                  <input
                    id={`${uid}-mins`}
                    type="number"
                    min={1}
                    max={180}
                    value={timerMinutes}
                    onChange={(e) => {
                      const m = Math.max(1, Number(e.target.value));
                      setTimerMinutes(m);
                      setTimerRunning(false);
                      setRemainingMs(m * 60_000);
                    }}
                    className="min-h-[44px] w-28 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                </div>
              )}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                <div className="font-mono text-5xl font-bold text-[var(--text)]">
                  {formatClockMs(remainingMs)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <PrimaryButton onClick={() => setTimerRunning((v) => !v)}>
                  {timerRunning ? "Pause" : "Start"}
                </PrimaryButton>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setRemainingMs(
                      toolId === "pomodoro-timer"
                        ? (pomoPhase === "focus" ? 25 : 5) * 60_000
                        : timerMinutes * 60_000
                    );
                  }}
                  className="min-h-[48px] rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)]"
                >
                  Reset
                </button>
              </div>
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Runs offline inside this window.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 6. Tone & Noise Generators
  if (toolId === "tone-generator" || toolId === "noise-generator") {
    const handleRenderWav = () => {
      const out =
        toolId === "noise-generator"
          ? generateNoiseWav(noiseColor, 5)
          : generateToneWav(toneFreq, toneWave, 3);
      setWavBytes(out.wavBytes);
    };
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-6">
          {toolId === "tone-generator" ? (
            <div className="space-y-4">
              <label className="block space-y-1 text-xs text-[var(--muted)]">
                <span>
                  Frequency: <strong className="text-[var(--text)]">{toneFreq} Hz</strong>
                </span>
                <input
                  type="range"
                  min={80}
                  max={2000}
                  value={toneFreq}
                  onChange={(e) => setToneFreq(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
              <SegmentedChoice
                ariaLabel="Waveform"
                value={toneWave}
                onChange={(v) => setToneWave(v as ToneWave)}
                options={[
                  { value: "sine", label: "Sine" },
                  { value: "triangle", label: "Triangle" },
                  { value: "square", label: "Square" },
                ]}
              />
            </div>
          ) : (
            <SegmentedChoice
              ariaLabel="Noise color"
              value={noiseColor}
              onChange={(v) => setNoiseColor(v as NoiseColor)}
              options={[
                { value: "white", label: "White noise" },
                { value: "pink", label: "Pink noise" },
                { value: "brown", label: "Brown noise" },
              ]}
            />
          )}
          <PrimaryButton onClick={handleRenderWav}>Generate clean WAV file</PrimaryButton>
          {wavBytes && (
            <ResultBar
              headline={`Ready (${formatBytes(wavBytes.byteLength)} WAV)`}
              actionLabel="Save WAV"
              onAction={() => saveOutputFile(wavBytes, `${toolId}.wav`, "audio/wav")}
            />
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Synthesized 100% locally as PCM WAV audio.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 7. Randomizers (dice, number, name, color, picker)
  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        {toolId === "dice-roller" && (
          <>
            <SegmentedChoice
              ariaLabel="Die type"
              value={diceSides}
              onChange={setDiceSides}
              options={[
                { value: "2", label: "Coin (d2)" },
                { value: "6", label: "d6" },
                { value: "12", label: "d12" },
                { value: "20", label: "d20" },
              ]}
            />
            <label className="block text-xs text-[var(--muted)]">
              <span>Number of dice / coins</span>
              <input
                type="number"
                min={1}
                max={20}
                value={diceCount}
                onChange={(e) => setDiceCount(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-28 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <PrimaryButton onClick={() => setDiceResult(rollDice(Number(diceSides), diceCount))}>
              {diceSides === "2" ? "Flip coin" : "Roll dice"}
            </PrimaryButton>
            {diceResult && (
              <ResultBar
                headline={
                  diceResult.isCoinFlip
                    ? diceResult.rolls.map((r) => (r === 1 ? "Heads" : "Tails")).join(", ")
                    : `Total: ${diceResult.total}`
                }
                detail={`Rolls: ${diceResult.rolls.join(", ")}`}
              />
            )}
          </>
        )}

        {toolId === "random-number" && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs text-[var(--muted)]">
                <span>Min</span>
                <input
                  type="number"
                  value={rndMin}
                  onChange={(e) => setRndMin(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>Max</span>
                <input
                  type="number"
                  value={rndMax}
                  onChange={(e) => setRndMax(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="text-xs text-[var(--muted)]">
                <span>How many</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={rndCount}
                  onChange={(e) => setRndCount(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
            </div>
            <PrimaryButton
              onClick={() => {
                setError(null);
                try {
                  setRndOutput(generateRandomNumbers(rndMin, rndMax, rndCount).join(", "));
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Error");
                }
              }}
            >
              Pick random numbers
            </PrimaryButton>
            {rndOutput && (
              <ResultBar
                headline={rndOutput}
                actionLabel={copied ? "Copied!" : "Copy"}
                onAction={() =>
                  navigator.clipboard
                    .writeText(rndOutput)
                    .then(() => setCopied(true))
                    .catch(() => {})
                }
              />
            )}
          </>
        )}

        {toolId === "random-name" && (
          <>
            <PrimaryButton onClick={() => setRndOutput(generateRandomNames(6).join("\n"))}>
              Generate 6 names
            </PrimaryButton>
            {rndOutput && (
              <pre className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text)]">
                {rndOutput}
              </pre>
            )}
          </>
        )}

        {toolId === "random-color" && (
          <>
            <PrimaryButton onClick={() => setRndColors(generateRandomColors(5))}>
              Roll fresh colors
            </PrimaryButton>
            <div className="grid grid-cols-5 gap-2">
              {rndColors.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() =>
                    navigator.clipboard
                      .writeText(c.hex)
                      .then(() => setCopied(true))
                      .catch(() => {})
                  }
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-xs"
                >
                  <span className="block h-12 w-full rounded-lg" style={{ background: c.hex }} />
                  <span className="mt-1.5 block font-mono font-medium text-[var(--text)]">
                    {c.hex}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {toolId === "random-picker" && (
          <>
            <StepLabel step={1} label="YOUR CHOICES (ONE PER LINE)" />
            <textarea
              rows={5}
              value={rndList}
              onChange={(e) => setRndList(e.target.value)}
              className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
            />
            <PrimaryButton
              onClick={() => {
                setError(null);
                try {
                  setRndOutput(pickRandomItems(rndList, 1)[0]);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Error");
                }
              }}
            >
              Pick one at random
            </PrimaryButton>
            {rndOutput && <ResultBar headline={`Picked: ${rndOutput}`} />}
          </>
        )}
        <p className="text-center text-xs text-[var(--muted)]">
          Uses local cryptographic randomness on your computer.
        </p>
      </div>
    </ToolLayout>
  );
}
