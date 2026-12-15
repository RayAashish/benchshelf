import { useEffect, useState } from "react";
import { sha256Text, sha256ToolboxFile } from "../../../core/engines/securityEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import type { ToolboxFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function Sha256View() {
  const { consumePendingFile } = useFileTransfer();
  const [initialFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [sourceMode, setSourceMode] = useState<"file" | "text">(initialFile ? "file" : "file");
  const [file, setFile] = useState<ToolboxFile | null>(initialFile);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [compareInput, setCompareInput] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setHash(null);
    setCopied(false);
    setError(null);
  }, [file, text, sourceMode]);

  const handleCompute = async () => {
    setLoading(true);
    setError(null);
    try {
      if (sourceMode === "file") {
        if (!file) throw new Error("Please choose a file first.");
        setHash(await sha256ToolboxFile(file));
      } else {
        setHash(await sha256Text(text));
      }
    } catch (err) {
      setHash(null);
      setError(err instanceof Error ? err.message : "Could not compute SHA-256 hash.");
    } finally {
      setLoading(false);
    }
  };

  const trimmedCompare = compareInput.trim().toLowerCase();
  const matchesCompare =
    hash !== null && trimmedCompare.length > 0 ? hash.toLowerCase() === trimmedCompare : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="WHAT TO HASH" />
          <SegmentedChoice<"file" | "text">
            ariaLabel="Hash source"
            value={sourceMode}
            onChange={setSourceMode}
            options={[
              { value: "file", label: "A file" },
              { value: "text", label: "Text" },
            ]}
          />
        </div>

        <div>
          <StepLabel
            step={2}
            label={sourceMode === "file" ? "YOUR FILE" : "YOUR TEXT"}
            rightSlot={
              sourceMode === "text" ? (
                <button
                  type="button"
                  onClick={() => setText("Benchshelf keeps all files local.")}
                  className="cursor-pointer rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
                >
                  Try an example
                </button>
              ) : undefined
            }
          />
          {sourceMode === "file" ? (
            !file ? (
              <DropZone
                compact
                title="Drop any file here"
                subtitle="Compute its SHA-256 fingerprint locally"
                onFilesSelected={(files) => {
                  if (files[0]) setFile(files[0]);
                }}
              />
            ) : (
              <FileCard file={file} onReplace={setFile} />
            )
          ) : (
            <textarea
              aria-label="Text to hash"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste text to hash..."
              className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)]"
            />
          )}
        </div>

        <PrimaryButton
          onClick={() => void handleCompute()}
          loading={loading}
          disabled={sourceMode === "file" && !file}
        >
          Calculate SHA-256
        </PrimaryButton>

        {hash && (
          <div className="space-y-4">
            <ResultBar
              headline="Done. SHA-256 checksum"
              detail={hash}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(hash);
                setCopied(true);
              }}
            />
            <div>
              <label
                htmlFor="sha256-compare"
                className="mb-1.5 block text-xs font-medium text-[var(--muted)]"
              >
                Compare against an expected hash (optional)
              </label>
              <input
                id="sha256-compare"
                type="text"
                value={compareInput}
                onChange={(e) => setCompareInput(e.target.value)}
                placeholder="Paste expected SHA-256 hex to verify..."
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 font-mono text-xs text-[var(--text)]"
              />
              {matchesCompare !== null && (
                <p
                  className={`mt-2 text-sm font-medium ${
                    matchesCompare ? "text-[var(--success-text)]" : "text-[var(--error-text)]"
                  }`}
                >
                  {matchesCompare
                    ? "Exact match — checksums are identical."
                    : "Does not match — the two checksums are different."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "sha256",
  name: "File SHA-256",
  category: "security",
  description: "Compute and verify the SHA-256 checksum of any file or text locally.",
  status: "ready",
  accepts: ["*"],
  keywords: ["sha256", "sha-256", "hash", "checksum", "verify", "digest", "fingerprint"],
  guide: {
    whatItDoes:
      "Computes SHA-256 fingerprints for files or text and lets you verify downloads against an expected hash.",
    steps: [
      "Pick A file or Text, then load your file or paste text.",
      "Press Compute SHA-256.",
      "Paste an expected hash in Compare to verify if it matches identically.",
    ],
    tips: ["Use this to verify downloaded installers match the publisher's checksum."],
    goodToKnow: "Streams files directly in Rust so large disk images work smoothly offline.",
  },

  component: Sha256View,
};

export default tool;
