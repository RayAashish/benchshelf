import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  analyzeFileSizes,
  compareTwoFiles,
  computeBatchRenamePlan,
  detectFileSignature,
  findDuplicateFiles,
  inspectFileDetails,
} from "../engines/fileToolsEngine";
import { decryptBytesAesGcm, encryptBytesAesGcm } from "../engines/securityEngine";
import { inspectImageMetadata } from "../engines/securityToolsEngine";
import { createZipArchive } from "../engines/zipEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  fromBrowserFile,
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

export type FilesToolKind =
  | "encrypt-file"
  | "decrypt-file"
  | "file-info"
  | "file-type-detector"
  | "file-compare"
  | "duplicate-files"
  | "file-size-analyzer"
  | "folder-inspector"
  | "batch-rename"
  | "exif-viewer";

export interface FilesToolViewProps {
  toolId: FilesToolKind;
  title: string;
  description: string;
  accepts?: string[];
}

export function FilesToolView({ toolId, title, description, accepts = [] }: FilesToolViewProps) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const first = consumePendingFile();
    return first ? [first] : [];
  });
  const [secondFile, setSecondFile] = useState<ToolboxFile | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [caseMode, setCaseMode] = useState<"preserve" | "lowercase" | "uppercase" | "slug">(
    "preserve"
  );
  const [addSequence, setAddSequence] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportText, setReportText] = useState<string | null>(null);
  const [summaryHeadline, setSummaryHeadline] = useState("");
  const [summaryDetail, setSummaryDetail] = useState("");
  const [outputBytes, setOutputBytes] = useState<Uint8Array | null>(null);
  const [outputFilename, setOutputFilename] = useState("result.txt");
  const [outputMime, setOutputMime] = useState("text/plain");

  const folderInputRef = useRef<HTMLInputElement>(null);
  const uid = useId();

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFiles([next]);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setReportText(null);
    setSummaryHeadline("");
    setSummaryDetail("");
    setOutputBytes(null);
    setPassword("");
    setConfirmPassword("");
  }, [toolId]);

  const isMulti =
    toolId === "duplicate-files" ||
    toolId === "file-size-analyzer" ||
    toolId === "folder-inspector" ||
    toolId === "batch-rename";

  const renamePreview = useMemo(() => {
    if (toolId !== "batch-rename" || files.length === 0) return [];
    try {
      return computeBatchRenamePlan(
        files.map((f) => f.name),
        { find: findText, replace: replaceText, prefix, suffix, caseMode, addSequence }
      );
    } catch {
      return [];
    }
  }, [toolId, files, findText, replaceText, prefix, suffix, caseMode, addSequence]);

  const handleFolderSelected = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const next: ToolboxFile[] = [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      const wrapped = fromBrowserFile(f);
      next.push({
        ...wrapped,
        name: f.webkitRelativePath || wrapped.name,
      });
    }
    setFiles((prev) => [...prev, ...next]);
    setError(null);
  };

  const handleRun = async () => {
    if (files.length === 0) {
      setError("Please choose a file first.");
      return;
    }
    if (toolId === "file-compare" && !secondFile) {
      setError("Please add a second file to compare against.");
      return;
    }
    setBusy(true);
    setError(null);
    setReportText(null);
    setOutputBytes(null);

    try {
      if (toolId === "encrypt-file") {
        if (!password) throw new Error("Please enter an encryption password.");
        if (password !== confirmPassword) {
          throw new Error("The two passwords do not match.");
        }
        const raw = await readToolboxFileBytes(files[0]);
        const encrypted = await encryptBytesAesGcm(raw, password);
        setOutputBytes(encrypted);
        setOutputFilename(`${files[0].name}.benchshelf-enc`);
        setOutputMime("application/octet-stream");
        setSummaryHeadline(`Encrypted ${files[0].name}`);
        setSummaryDetail(
          `AES-256-GCM • ${formatBytes(encrypted.byteLength)}. Keep your password safe — lost passwords cannot be recovered.`
        );
      } else if (toolId === "decrypt-file") {
        if (!password) throw new Error("Please enter the file password.");
        const raw = await readToolboxFileBytes(files[0]);
        const dec = await decryptBytesAesGcm(raw, password);
        const restoredName =
          files[0].name.replace(/\.benchshelf-enc$/i, "") || "decrypted-file.bin";
        setOutputBytes(dec);
        setOutputFilename(restoredName);
        setOutputMime("application/octet-stream");
        setSummaryHeadline(`Decrypted ${restoredName}`);
        setSummaryDetail(`${formatBytes(dec.byteLength)} restored locally.`);
      } else if (toolId === "file-info") {
        const raw = await readToolboxFileBytes(files[0]);
        const info = await inspectFileDetails(raw, files[0].name);
        const lines = [
          `File name: ${info.name}`,
          `Exact size: ${info.byteSize.toLocaleString()} bytes (${formatBytes(info.byteSize)})`,
          `Detected format: ${info.signature.detectedType} (.${info.signature.extension})`,
          `MIME guess: ${info.signature.mime}`,
          `Extension check: ${
            info.signature.extensionMatches
              ? "Matches file signature"
              : `Warning — declared .${info.signature.declaredExtension || "none"} differs from .${info.signature.extension}`
          }`,
          `SHA-256: ${info.sha256}`,
          ...(info.lineCount !== null ? [`Text lines: ${info.lineCount}`] : []),
          `Header bytes: ${info.hexPreview || "(empty)"}`,
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename(`${files[0].name}-info.txt`);
        setOutputMime("text/plain");
        setSummaryHeadline(`${info.signature.detectedType} • ${formatBytes(info.byteSize)}`);
        setSummaryDetail(`SHA-256 starts with ${info.sha256.slice(0, 12)}…`);
      } else if (toolId === "file-type-detector") {
        const raw = await readToolboxFileBytes(files[0]);
        const sig = detectFileSignature(raw, files[0].name);
        const lines = [
          `Detected type: ${sig.detectedType}`,
          `Likely category: ${sig.categoryHint}`,
          `Expected extension: .${sig.extension}`,
          `Declared extension: ${sig.declaredExtension ? `.${sig.declaredExtension}` : "(none)"}`,
          `MIME type: ${sig.mime}`,
          `Extension matches signature: ${sig.extensionMatches ? "Yes" : "No — file may be misnamed"}`,
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename(`${files[0].name}-signature.txt`);
        setOutputMime("text/plain");
        setSummaryHeadline(sig.detectedType);
        setSummaryDetail(
          sig.extensionMatches
            ? `Signature matches .${sig.extension}`
            : `Heads up: extension .${sig.declaredExtension} does not match signature .${sig.extension}`
        );
      } else if (toolId === "exif-viewer") {
        const raw = await readToolboxFileBytes(files[0]);
        const report = inspectImageMetadata(raw);
        const lines = [
          `Image format: ${report.format}${report.width && report.height ? ` (${report.width} × ${report.height})` : ""}`,
          `GPS location tags: ${report.hasGps ? report.gpsSummary : "None detected"}`,
          `Metadata entries (${report.entries.length}):`,
          ...(report.entries.length > 0
            ? report.entries.map((e) => `  [${e.group}] ${e.tag}: ${e.value}`)
            : ["  No EXIF, GPS, XMP, or comment metadata found."]),
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename(`${files[0].name}-exif.txt`);
        setOutputMime("text/plain");
        setSummaryHeadline(
          report.hasMetadata
            ? `${report.entries.length} metadata ${report.entries.length === 1 ? "entry" : "entries"} found`
            : "Clean photo — no EXIF metadata found"
        );
        setSummaryDetail(
          report.hasGps
            ? "Location tags detected. Use Remove EXIF Data to strip them."
            : `${report.format} inspected locally.`
        );
      } else if (toolId === "file-compare" && secondFile) {
        const [a, b] = await Promise.all([
          readToolboxFileBytes(files[0]),
          readToolboxFileBytes(secondFile),
        ]);
        const cmp = await compareTwoFiles(a, b);
        const lines = [
          `File A: ${files[0].name} (${formatBytes(cmp.sizeA)}, ${cmp.sizeA} bytes)`,
          `File B: ${secondFile.name} (${formatBytes(cmp.sizeB)}, ${cmp.sizeB} bytes)`,
          `Result: ${cmp.identical ? "EXACT MATCH (identical bytes)" : "DIFFERENT"}`,
          `SHA-256 A: ${cmp.sha256A}`,
          `SHA-256 B: ${cmp.sha256B}`,
          ...(cmp.firstDifferenceOffset !== null
            ? [`First differing byte offset: ${cmp.firstDifferenceOffset}`]
            : []),
          ...(cmp.textDiffPreview ? ["", "Text diff preview:", cmp.textDiffPreview] : []),
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename("file-comparison.txt");
        setOutputMime("text/plain");
        setSummaryHeadline(cmp.identical ? "Files are identical" : "Files differ");
        setSummaryDetail(
          cmp.identical
            ? `Matching SHA-256 checksum (${cmp.sha256A.slice(0, 12)}…)`
            : `First difference at byte ${cmp.firstDifferenceOffset ?? 0}`
        );
      } else if (toolId === "duplicate-files") {
        const loaded = await Promise.all(
          files.map(async (f) => ({ name: f.name, bytes: await readToolboxFileBytes(f) }))
        );
        const dup = await findDuplicateFiles(loaded);
        const lines = [
          `Scanned ${dup.totalFiles} files (${dup.uniqueCount} unique)`,
          `Duplicate groups: ${dup.duplicateGroups.length}`,
          `Reclaimable duplicate bytes: ${formatBytes(dup.wastedBytes)}`,
          "",
          ...dup.duplicateGroups.flatMap((g, idx) => [
            `Group ${idx + 1} (${formatBytes(g.size)} each, ${g.files.length} copies):`,
            ...g.files.map((name) => `  - ${name}`),
          ]),
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename("duplicate-files-report.txt");
        setOutputMime("text/plain");
        setSummaryHeadline(
          dup.duplicateGroups.length > 0
            ? `Found ${dup.duplicateGroups.length} duplicate group(s)`
            : "No duplicate files found"
        );
        setSummaryDetail(`${formatBytes(dup.wastedBytes)} in duplicate copies`);
      } else if (toolId === "file-size-analyzer" || toolId === "folder-inspector") {
        const loaded = await Promise.all(
          files.map(async (f) => ({ name: f.name, bytes: await readToolboxFileBytes(f) }))
        );
        const analysis = analyzeFileSizes(loaded);
        const lines = [
          `Total files: ${analysis.totalFiles}`,
          `Total size: ${formatBytes(analysis.totalBytes)} (${analysis.totalBytes.toLocaleString()} bytes)`,
          `Empty (0 byte) files: ${analysis.emptyCount}`,
          "",
          "By file type:",
          ...analysis.byExtension.map(
            (e) =>
              `  ${e.extension}: ${e.count} file(s), ${formatBytes(e.totalBytes)} (${e.sharePercent}%)`
          ),
          "",
          "Largest files:",
          ...analysis.largestFiles
            .slice(0, 20)
            .map((f, i) => `  ${i + 1}. ${f.name} — ${formatBytes(f.size)} (${f.sharePercent}%)`),
        ].join("\n");
        setReportText(lines);
        setOutputBytes(new TextEncoder().encode(lines + "\n"));
        setOutputFilename(`${toolId}-report.txt`);
        setOutputMime("text/plain");
        setSummaryHeadline(`${analysis.totalFiles} files • ${formatBytes(analysis.totalBytes)}`);
        setSummaryDetail(`${analysis.byExtension.length} file extension groups`);
      } else if (toolId === "batch-rename") {
        const loaded = await Promise.all(
          files.map(async (f) => ({ name: f.name, bytes: await readToolboxFileBytes(f) }))
        );
        const plan = computeBatchRenamePlan(
          loaded.map((l) => l.name),
          { find: findText, replace: replaceText, prefix, suffix, caseMode, addSequence }
        );
        const zipItems = loaded.map((item, idx) => ({
          name: plan[idx].renamed,
          bytes: item.bytes,
        }));
        const zipBytes = await createZipArchive(zipItems, "balanced");
        setOutputBytes(zipBytes);
        setOutputFilename("renamed-files.zip");
        setOutputMime("application/zip");
        setReportText(plan.map((p) => `${p.original}  →  ${p.renamed}`).join("\n"));
        setSummaryHeadline(`Renamed ${plan.length} file(s)`);
        setSummaryDetail(
          `Packaged cleanly into renamed-files.zip (${formatBytes(zipBytes.byteLength)})`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process that file.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!outputBytes) return;
    await saveOutputFile(outputBytes, outputFilename, outputMime);
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label={
              toolId === "file-compare"
                ? "FIRST FILE"
                : isMulti
                  ? "YOUR FILES OR FOLDER"
                  : "YOUR FILE"
            }
          />
          {!isMulti ? (
            files[0] ? (
              <FileCard file={files[0]} onReplace={(next) => setFiles([next])} accept={accepts} />
            ) : (
              <DropZone
                multiple={false}
                accept={accepts}
                onFilesSelected={(next) => {
                  setFiles(next.slice(0, 1));
                  setError(null);
                  setReportText(null);
                  setOutputBytes(null);
                }}
              />
            )
          ) : (
            <div className="space-y-3">
              {files.length > 0 && (
                <MultiFileList files={files} onChange={setFiles} accept={accepts} />
              )}
              <DropZone
                multiple={true}
                accept={accepts}
                onFilesSelected={(next) => {
                  setFiles((prev) => [...prev, ...next]);
                  setError(null);
                }}
              />
              <div className="flex items-center justify-end">
                <input
                  ref={folderInputRef}
                  type="file"
                  className="hidden"
                  {...({ webkitdirectory: "" } as Record<string, string>)}
                  multiple
                  onChange={(e) => handleFolderSelected(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Choose a folder…
                </button>
              </div>
            </div>
          )}
        </div>

        {toolId === "file-compare" && (
          <div>
            <StepLabel step={2} label="SECOND FILE TO COMPARE" />
            {secondFile ? (
              <FileCard file={secondFile} onReplace={setSecondFile} accept={accepts} />
            ) : (
              <DropZone
                multiple={false}
                accept={accepts}
                onFilesSelected={(next) => {
                  setSecondFile(next[0] ?? null);
                  setError(null);
                }}
              />
            )}
          </div>
        )}

        {(toolId === "encrypt-file" || toolId === "decrypt-file") && (
          <div className="space-y-3">
            <StepLabel step={2} label="PASSWORD" />
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--muted)]">
              Uses AES-256-GCM encryption on this computer. Lost passwords cannot be recovered.
            </div>
            <div>
              <label
                htmlFor={`${uid}-pw`}
                className="block text-xs font-medium text-[var(--muted)]"
              >
                Password
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id={`${uid}-pw`}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a strong password"
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            {toolId === "encrypt-file" && (
              <div>
                <label
                  htmlFor={`${uid}-pw2`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  Confirm password
                </label>
                <input
                  id={`${uid}-pw2`}
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            )}
          </div>
        )}

        {toolId === "batch-rename" && (
          <div className="space-y-4">
            <StepLabel step={2} label="RENAME RULES" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`${uid}-find`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  Find text
                </label>
                <input
                  id={`${uid}-find`}
                  type="text"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="e.g. IMG_"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${uid}-replace`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  Replace with
                </label>
                <input
                  id={`${uid}-replace`}
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="e.g. trip-"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${uid}-prefix`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  Add prefix
                </label>
                <input
                  id={`${uid}-prefix`}
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${uid}-suffix`}
                  className="block text-xs font-medium text-[var(--muted)]"
                >
                  Add suffix
                </label>
                <input
                  id={`${uid}-suffix`}
                  type="text"
                  value={suffix}
                  onChange={(e) => setSuffix(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            </div>
            <SegmentedChoice
              ariaLabel="Case format"
              value={caseMode}
              onChange={(v) => setCaseMode(v as typeof caseMode)}
              options={[
                { value: "preserve", label: "Keep" },
                { value: "lowercase", label: "lowercase" },
                { value: "uppercase", label: "UPPER" },
                { value: "slug", label: "web-slug" },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={addSequence}
                onChange={(e) => setAddSequence(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Add sequential numbers (-001, -002…)</span>
            </label>
            {renamePreview.length > 0 && (
              <div className="max-h-40 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs font-mono text-[var(--text)]">
                {renamePreview.map((row) => (
                  <div key={row.original + row.renamed} className="py-0.5">
                    {row.original} → <span className="font-semibold">{row.renamed}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div>
          <PrimaryButton onClick={() => void handleRun()} disabled={busy || files.length === 0}>
            {busy
              ? "Working…"
              : toolId === "encrypt-file"
                ? "Encrypt file"
                : toolId === "decrypt-file"
                  ? "Decrypt file"
                  : toolId === "batch-rename"
                    ? "Build renamed ZIP"
                    : toolId === "file-compare"
                      ? "Compare files"
                      : "Analyze"}
          </PrimaryButton>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>

        {reportText && (
          <pre className="max-h-72 overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
            {reportText}
          </pre>
        )}

        {outputBytes && (
          <ResultBar
            headline={summaryHeadline || "Done."}
            detail={summaryDetail}
            actionLabel="Save"
            onAction={() => handleSave()}
          />
        )}
      </div>
    </ToolLayout>
  );
}
