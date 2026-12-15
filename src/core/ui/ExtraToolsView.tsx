import { useEffect, useId, useMemo, useState } from "react";
import { convertTextToPdf } from "../engines/documentToPdfEngine";
import {
  analyzeReadability,
  buildCssGridCode,
  buildQrZipFromCsv,
  calculateEligibilityMilestones,
  calculateGpaFromLines,
  calculateWeeklyTimesheet,
  cleanClipboardText,
  computeSriHashes,
  extractTextBatch,
  parseFlashcards,
  planReadingSchedule,
  scaleRecipeText,
  scanTextForSecrets,
  settleGroupExpenses,
  SHOE_SIZE_CHART,
  splitFileIntoChunksZip,
  suggestSleepCycles,
  verifyFileChecksum,
} from "../engines/extraToolsEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { MultiFileList } from "./MultiFileList";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export type ExtraToolKind =
  | "checksum-verifier"
  | "file-splitter"
  | "batch-csv-qr"
  | "batch-text-extract"
  | "clipboard-cleaner"
  | "age-eligibility-calculator"
  | "expense-splitter"
  | "reading-pace-planner"
  | "gpa-calculator"
  | "sleep-cycle-calculator"
  | "recipe-scaler"
  | "clothing-shoe-size"
  | "secret-scanner"
  | "sri-hash-generator"
  | "meeting-agenda-notes"
  | "timesheet-tracker"
  | "css-grid-generator"
  | "interview-prep-cards"
  | "readability-checker"
  | "flashcard-maker";

export function ExtraToolsView({
  toolId,
  title,
  description,
}: {
  toolId: ExtraToolKind;
  title: string;
  description: string;
}) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const f = consumePendingFile();
    return f ? [f] : [];
  });
  const uid = useId();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Generic state across modes
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [numA, setNumA] = useState(1);
  const [numB, setNumB] = useState(14);
  const [numC, setNumC] = useState(320);
  const [mode, setMode] = useState("wake-at");

  // Timesheet Mon-Fri + Sat-Sun
  const [weekHours, setWeekHours] = useState([8, 8, 8, 8, 8, 0, 0]);

  // Flashcards
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Outputs
  const [outText, setOutText] = useState("");
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [outName, setOutName] = useState("result.txt");
  const [outMime, setOutMime] = useState("text/plain");
  const [headline, setHeadline] = useState("");

  useEffect(() => {
    if (pendingFile) {
      const f = consumePendingFile();
      if (f) setFiles([f]);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setOutText("");
    setOutBytes(null);
    setHeadline("");
    setCopied(false);
    setCardIdx(0);
    setCardFlipped(false);

    if (toolId === "batch-csv-qr")
      setTextA("label\nhttps://example.com\nDesk Check-in\nWiFi Guest");
    else if (toolId === "clipboard-cleaner")
      setTextA("<b>“Hello\u200B World”</b>\u00A0— cleanly pasted\n\n\nNext paragraph");
    else if (toolId === "age-eligibility-calculator") {
      setTextA("2004-06-15");
      setTextB("2026-03-15");
      setNumA(18);
    } else if (toolId === "expense-splitter") setTextA("Alex: 120\nMaya: 45\nSam: 15");
    else if (toolId === "gpa-calculator") setTextA("A, 3\nB+, 4\nA-, 3");
    else if (toolId === "sleep-cycle-calculator") {
      setTextA("07:00");
      setMode("wake-at");
    } else if (toolId === "recipe-scaler") {
      setTextA("2 cups flour\n1/2 cup sugar\n1.5 tsp vanilla\n½ tsp salt");
      setNumA(2);
    } else if (toolId === "secret-scanner") setTextA("PORT=3000\n# Paste config or diff here");
    else if (toolId === "sri-hash-generator") setTextA("console.log('local asset');");
    else if (toolId === "meeting-agenda-notes") {
      setTextA("Weekly Product Sync");
      setTextB("1. Release checklist (Alex)\n2. Privacy audit sign-off (Maya)");
    } else if (toolId === "interview-prep-cards") setTextA("Cut release delays cleanly");
    else if (toolId === "readability-checker")
      setTextA("Every file stays on your computer. Simple tools save time and keep work private.");
    else if (toolId === "flashcard-maker")
      setTextA(
        "HTTP 200 | Request succeeded\nSHA-256 | 256-bit cryptographic hash digest\nAES-256-GCM | Authenticated symmetric encryption"
      );
    else if (toolId === "reading-pace-planner") {
      setNumC(280);
      setNumB(60);
      setNumA(11);
    } else if (toolId === "css-grid-generator") {
      setNumA(3);
      setNumB(2);
      setNumC(16);
    } else if (toolId === "timesheet-tracker") {
      setNumA(35);
      setNumB(40);
    } else if (toolId === "file-splitter") {
      setNumA(512);
    } else setTextA("");
  }, [toolId]);

  const flashcards = useMemo(() => {
    if (toolId !== "flashcard-maker") return [];
    try {
      return parseFlashcards(textA);
    } catch {
      return [];
    }
  }, [toolId, textA]);

  // 1. Clothing & Shoe Size Chart (pure calm offline table)
  if (toolId === "clothing-shoe-size") {
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-4">
          <StepLabel step={1} label="SHOE & FOOT LENGTH CONVERSION" />
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2.5">Foot (cm)</th>
                  <th className="px-3 py-2.5">US Women</th>
                  <th className="px-3 py-2.5">US Men</th>
                  <th className="px-3 py-2.5">UK</th>
                  <th className="px-3 py-2.5">EU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[var(--text)]">
                {SHOE_SIZE_CHART.map((r) => (
                  <tr key={r.cm}>
                    <td className="px-3 py-2 font-mono">{r.cm} cm</td>
                    <td className="px-3 py-2">{r.usWomen}</td>
                    <td className="px-3 py-2">{r.usMen}</td>
                    <td className="px-3 py-2">{r.uk}</td>
                    <td className="px-3 py-2">{r.eu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-xs text-[var(--muted)]">
            Reference chart stored completely offline.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 2. Flashcard Maker
  if (toolId === "flashcard-maker") {
    const activeCard = flashcards[cardIdx % Math.max(1, flashcards.length)];
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-6">
          <div>
            <StepLabel step={1} label="CARDS ('FRONT | BACK' PER LINE)" />
            <textarea
              aria-label="Flashcard deck lines (front | back)"
              rows={4}
              value={textA}
              onChange={(e) => {
                setTextA(e.target.value);
                setCardIdx(0);
                setCardFlipped(false);
              }}
              className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
            />
          </div>
          {activeCard && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setCardFlipped((v) => !v)}
                className="flex min-h-[160px] w-full flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center hover:border-[var(--accent)]"
              >
                <span className="text-xs font-semibold tracking-wider text-[var(--muted)]">
                  {cardFlipped ? "BACK (ANSWER)" : "FRONT (QUESTION)"} •{" "}
                  {(cardIdx % flashcards.length) + 1}/{flashcards.length}
                </span>
                <span className="mt-3 text-lg font-semibold text-[var(--text)]">
                  {cardFlipped ? activeCard.back : activeCard.front}
                </span>
                <span className="mt-3 text-xs text-[var(--muted)]">Click card to flip</span>
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((i) => (i - 1 + flashcards.length) % flashcards.length);
                  }}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)]"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((i) => (i + 1) % flashcards.length);
                  }}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Decks stay private on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // 3. CSS Grid live generator
  if (toolId === "css-grid-generator") {
    const css = buildCssGridCode(numA, numB, numC);
    return (
      <ToolLayout toolId={toolId} title={title} description={description}>
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-[var(--muted)]">
              <span>Columns</span>
              <input
                type="number"
                min={1}
                max={12}
                value={numA}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Rows</span>
              <input
                type="number"
                min={1}
                max={12}
                value={numB}
                onChange={(e) => setNumB(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Gap (px)</span>
              <input
                type="number"
                min={0}
                max={64}
                value={numC}
                onChange={(e) => setNumC(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
          <div
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${Math.max(1, numA)}, minmax(0, 1fr))`,
              gap: `${Math.max(0, numC)}px`,
            }}
          >
            {Array.from({ length: Math.min(24, Math.max(1, numA) * Math.max(1, numB)) }, (_, i) => (
              <div
                key={i}
                className="rounded-lg border border-[var(--accent)] bg-[var(--accent-tint)] py-3 text-center text-xs font-medium text-[var(--text)]"
              >
                {i + 1}
              </div>
            ))}
          </div>
          <pre className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
            {css}
          </pre>
          <ResultBar
            headline="CSS Grid snippet ready"
            actionLabel={copied ? "Copied!" : "Copy CSS"}
            onAction={() =>
              navigator.clipboard
                .writeText(css)
                .then(() => setCopied(true))
                .catch(() => {})
            }
          />
        </div>
      </ToolLayout>
    );
  }

  const handleRun = async () => {
    setError(null);
    setOutBytes(null);
    setOutText("");
    setHeadline("");
    try {
      if (toolId === "checksum-verifier") {
        if (!files[0]) throw new Error("Choose a file first.");
        const raw = await readToolboxFileBytes(files[0]);
        const res = await verifyFileChecksum(raw, textA);
        setHeadline(
          res.matches
            ? `Verified match (${res.algorithm})`
            : `Mismatch (${res.algorithm}) — digests differ`
        );
        setOutText(
          `Algorithm: ${res.algorithm}\nExpected:  ${res.expected}\nComputed:  ${res.actual}\nMatch:     ${res.matches ? "YES" : "NO"}`
        );
      } else if (toolId === "file-splitter") {
        if (!files[0]) throw new Error("Choose a file to split.");
        const raw = await readToolboxFileBytes(files[0]);
        const res = await splitFileIntoChunksZip(raw, files[0].name, numA);
        setOutBytes(res.zipBytes);
        setOutName(`${files[0].name}-parts.zip`);
        setOutMime("application/zip");
        setHeadline(
          `Split into ${res.partCount} part(s) (${formatBytes(res.zipBytes.byteLength)} ZIP)`
        );
      } else if (toolId === "batch-text-extract") {
        const loaded = await Promise.all(
          files.map(async (f) => ({ name: f.name, bytes: await readToolboxFileBytes(f) }))
        );
        const res = await extractTextBatch(loaded);
        setOutText(res.combinedText);
        setOutBytes(new TextEncoder().encode(res.combinedText));
        setOutName("combined-text.txt");
        setOutMime("text/plain");
        setHeadline(`Extracted ${res.totalChars} characters from ${res.fileCount} file(s)`);
      } else if (toolId === "batch-csv-qr") {
        const res = await buildQrZipFromCsv(textA, 0);
        setOutBytes(res.zipBytes);
        setOutName("qr-batch-pack.zip");
        setOutMime("application/zip");
        setHeadline(
          `Generated ${res.count} PNG QR codes (${formatBytes(res.zipBytes.byteLength)})`
        );
      } else if (toolId === "clipboard-cleaner") {
        const res = cleanClipboardText(textA);
        setOutText(res.cleaned);
        setHeadline(`Cleaned text (${res.removedCount} hidden/formatting characters removed)`);
      } else if (toolId === "age-eligibility-calculator") {
        const res = calculateEligibilityMilestones(textA, textB, numA);
        setHeadline(
          `Age: ${res.age.years}y ${res.age.months}m ${res.age.days}d • Custom (${numA}+): ${res.customEligible ? "Eligible" : "Not yet"}`
        );
        setOutText(
          res.milestones
            .map(
              (m) =>
                `${m.eligible ? "[YES]" : "[NO ]"} ${m.label}${m.yearsRemaining > 0 ? ` (${m.yearsRemaining}y left)` : ""}`
            )
            .join("\n")
        );
      } else if (toolId === "expense-splitter") {
        const res = settleGroupExpenses(textA);
        setHeadline(`Total: ${res.grandTotal} • Equal share: ${res.equalShare} per person`);
        setOutText(
          res.transfers.length > 0
            ? res.transfers.map((t) => `${t.from} pays ${t.to}: ${t.amount}`).join("\n")
            : "Everyone already paid evenly."
        );
      } else if (toolId === "reading-pace-planner") {
        const res = planReadingSchedule(numC, numB, numA);
        setHeadline(`${res.pagesPerDay} pages/day (~${res.minutesPerDay} min/day)`);
        setOutText(`Remaining pages: ${res.remainingPages} (${res.progressPercent}% finished)`);
      } else if (toolId === "gpa-calculator") {
        const res = calculateGpaFromLines(textA);
        setHeadline(`Term GPA: ${res.gpa} across ${res.totalCredits} credits`);
        setOutText(
          `Courses: ${res.courseCount}\nCredits: ${res.totalCredits}\nGPA (4.0 scale): ${res.gpa}`
        );
      } else if (toolId === "sleep-cycle-calculator") {
        const list = suggestSleepCycles(textA, mode === "sleep-at" ? "sleep-at" : "wake-at");
        setHeadline(`Suggested times (${list.length} 90-min cycle options)`);
        setOutText(
          list.map((c) => `${c.cycles} cycles (${c.hours}h sleep): ${c.suggestedTime}`).join("\n")
        );
      } else if (toolId === "recipe-scaler") {
        const scaled = scaleRecipeText(textA, numA);
        setOutText(scaled);
        setHeadline(`Scaled ingredients by ${numA}×`);
      } else if (toolId === "secret-scanner") {
        const res = scanTextForSecrets(textA);
        setHeadline(
          res.clean
            ? "No obvious secret patterns detected"
            : `Found ${res.findings.length} potential secret pattern(s)`
        );
        setOutText(
          res.clean
            ? `Scanned ${res.lineCount} line(s) cleanly.`
            : res.findings.map((f) => `Line ${f.line}: ${f.rule} (${f.preview})`).join("\n")
        );
      } else if (toolId === "sri-hash-generator") {
        const bytes = files[0]
          ? await readToolboxFileBytes(files[0])
          : new TextEncoder().encode(textA);
        const res = await computeSriHashes(bytes);
        setOutText(
          `SHA-384 (recommended):\n${res.sha384}\n\nHTML Tag:\n${res.htmlTag}\n\nSHA-256: ${res.sha256}\nSHA-512: ${res.sha512}`
        );
        setHeadline("Generated SRI integrity digests");
      } else if (toolId === "meeting-agenda-notes") {
        const docText = `MEETING NOTES: ${textA}\n\nAgenda & Action Items:\n${textB}`;
        const pdf = await convertTextToPdf(docText, { title: textA, pageSize: "letter" });
        setOutText(docText);
        setOutBytes(pdf.bytes);
        setOutName("meeting-notes.pdf");
        setOutMime("application/pdf");
        setHeadline(`Meeting notes PDF ready (${formatBytes(pdf.bytes.byteLength)})`);
      } else if (toolId === "timesheet-tracker") {
        const res = calculateWeeklyTimesheet(weekHours, numA, numB);
        setHeadline(
          `Total ${res.totalHours}h • Pay: $${res.totalPay} (${res.overtimeHours}h overtime)`
        );
        setOutText(
          `Regular hours: ${res.regularHours}h\nOvertime hours: ${res.overtimeHours}h\nWeekly gross: $${res.totalPay}`
        );
      } else if (toolId === "interview-prep-cards") {
        const starText = `STAR STORY: ${textA}\n\nSituation: ${textB}\nTask / Action / Result: Draft offline practice points clearly.`;
        setOutText(starText);
        setHeadline("Saved local STAR outline");
      } else if (toolId === "readability-checker") {
        const res = analyzeReadability(textA);
        setHeadline(`Grade ${res.fkGrade} • Flesch Ease ${res.fleschEase}/100`);
        setOutText(
          `Words: ${res.wordCount}\nSentences: ${res.sentenceCount}\nAvg words/sentence: ${res.avgWordsPerSentence}\nLong 3+ syllable words: ${res.complexWordCount}`
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not process inputs.");
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        {(toolId === "checksum-verifier" ||
          toolId === "file-splitter" ||
          toolId === "batch-text-extract") && (
          <div>
            <StepLabel
              step={1}
              label={toolId === "batch-text-extract" ? "YOUR TEXT FILES" : "YOUR FILE"}
            />
            {toolId === "batch-text-extract" ? (
              <div className="space-y-3">
                {files.length > 0 && (
                  <MultiFileList
                    files={files}
                    onChange={setFiles}
                    accept={[".txt", ".md", ".csv", ".json", ".html", ".xml"]}
                  />
                )}
                <DropZone
                  multiple={true}
                  accept={[".txt", ".md", ".csv", ".json", ".html", ".xml"]}
                  onFilesSelected={(l) => setFiles((p) => [...p, ...l])}
                />
              </div>
            ) : files[0] ? (
              <FileCard file={files[0]} onReplace={(f) => setFiles([f])} />
            ) : (
              <DropZone
                multiple={false}
                accept={[]}
                onFilesSelected={(l) => l[0] && setFiles([l[0]])}
              />
            )}
          </div>
        )}

        {toolId === "checksum-verifier" && (
          <label className="block text-xs text-[var(--muted)]">
            <span>Expected checksum (SHA-256 / SHA-384 / SHA-512 / SHA-1)</span>
            <input
              type="text"
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              placeholder="Paste hex checksum from download page…"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 font-mono text-sm text-[var(--text)]"
            />
          </label>
        )}

        {toolId === "file-splitter" && (
          <label className="block text-xs text-[var(--muted)]">
            <span>Chunk size (KB)</span>
            <input
              type="number"
              min={1}
              value={numA}
              onChange={(e) => setNumA(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-40 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </label>
        )}

        {(toolId === "batch-csv-qr" ||
          toolId === "clipboard-cleaner" ||
          toolId === "expense-splitter" ||
          toolId === "gpa-calculator" ||
          toolId === "recipe-scaler" ||
          toolId === "secret-scanner" ||
          toolId === "sri-hash-generator" ||
          toolId === "readability-checker") && (
          <div>
            <StepLabel step={1} label="YOUR INPUT" />
            <textarea
              aria-label="Tool text input"
              rows={5}
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 font-mono text-sm text-[var(--text)]"
            />
            {toolId === "recipe-scaler" && (
              <label className="mt-3 block text-xs text-[var(--muted)]">
                <span>Multiplier (0.5 = half, 2 = double)</span>
                <input
                  type="number"
                  step="0.25"
                  value={numA}
                  onChange={(e) => setNumA(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-36 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
            )}
          </div>
        )}

        {toolId === "age-eligibility-calculator" && (
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-[var(--muted)]">
              <span>Birth date</span>
              <input
                type="date"
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>As of date</span>
              <input
                type="date"
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Custom cutoff age</span>
              <input
                type="number"
                value={numA}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        )}

        {toolId === "reading-pace-planner" && (
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-[var(--muted)]">
              <span>Total pages</span>
              <input
                type="number"
                value={numC}
                onChange={(e) => setNumC(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Pages read</span>
              <input
                type="number"
                value={numB}
                onChange={(e) => setNumB(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              <span>Days remaining</span>
              <input
                type="number"
                value={numA}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        )}

        {toolId === "sleep-cycle-calculator" && (
          <div className="space-y-3">
            <SegmentedChoice
              ariaLabel="Sleep planning mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "wake-at", label: "I want to wake up at" },
                { value: "sleep-at", label: "I go to bed at" },
              ]}
            />
            <label className="block text-xs text-[var(--muted)]">
              <span>Time (HH:MM 24h)</span>
              <input
                type="text"
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className="mt-1 min-h-[44px] w-40 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        )}

        {(toolId === "meeting-agenda-notes" || toolId === "interview-prep-cards") && (
          <div className="space-y-3">
            <label className="block text-xs text-[var(--muted)]">
              <span>{toolId === "meeting-agenda-notes" ? "Meeting title" : "Story headline"}</span>
              <input
                type="text"
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="block text-xs text-[var(--muted)]">
              <span>Notes / Bullet points</span>
              <textarea
                rows={4}
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        )}

        {toolId === "timesheet-tracker" && (
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-1.5">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                <label key={day} className="text-center text-xs text-[var(--muted)]">
                  <span>{day}</span>
                  <input
                    aria-label={`${day} hours`}
                    type="number"
                    step="0.5"
                    value={weekHours[i]}
                    onChange={(e) =>
                      setWeekHours((prev) =>
                        prev.map((v, j) => (j === i ? Number(e.target.value) : v))
                      )
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-1 text-center text-sm text-[var(--text)]"
                  />
                </label>
              ))}
            </div>
            <label className="block text-xs text-[var(--muted)]">
              <span>Hourly rate ($)</span>
              <input
                type="number"
                value={numA}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-36 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        )}

        <PrimaryButton onClick={() => void handleRun()}>Run locally</PrimaryButton>

        {outText && (
          <pre
            id={`${uid}-out`}
            className="max-h-64 overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)] whitespace-pre-wrap"
          >
            {outText}
          </pre>
        )}

        {headline && (
          <ResultBar
            headline={headline}
            actionLabel={outBytes ? "Save" : copied ? "Copied!" : "Copy"}
            onAction={
              outBytes
                ? () => saveOutputFile(outBytes, outName, outMime)
                : () =>
                    navigator.clipboard
                      .writeText(outText)
                      .then(() => setCopied(true))
                      .catch(() => {})
            }
          />
        )}
        <p className="text-center text-xs text-[var(--muted)]">
          Everything works strictly on your computer.
        </p>
      </div>
    </ToolLayout>
  );
}
