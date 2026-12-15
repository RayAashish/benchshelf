import { useEffect, useId, useMemo, useState } from "react";
import { APP_VERSION, GIT_COMMIT } from "../constants";
import { generateTotpCode } from "../engines/devCodecsEngine";
import { evaluateSafeJsSnippet } from "../engines/devWebSqlEngine";
import { formatMarkdown, markdownToCleanHtml } from "../engines/textToolsEngine";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { ToolLayout } from "./ToolLayout";

export interface ReferenceRow {
  code: string;
  label: string;
  detail: string;
}

interface ReferenceToolViewProps {
  toolId: string;
  title: string;
  description: string;
  mode: "table" | "keyboard" | "system-info" | "totp" | "playground";
  rows?: ReferenceRow[];
  playgroundKind?: "html" | "css" | "js";
  defaultCode?: string;
}

/**
 * Shared local interactive view for reference tables, keyboard event inspection,
 * desktop system/build info, RFC 6238 TOTP codes, and safe CSP-compliant playgrounds.
 */
export function ReferenceToolView({
  toolId,
  title,
  description,
  mode,
  rows = [],
  playgroundKind = "html",
  defaultCode = "",
}: ReferenceToolViewProps) {
  const [query, setQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState<{
    key: string;
    code: string;
    location: number;
    mods: string[];
  } | null>(null);

  const [secret, setSecret] = useState("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  const [totp, setTotp] = useState<{ code: string; secondsRemaining: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState(defaultCode);
  const [jsOutput, setJsOutput] = useState<string | null>(null);

  useEffect(() => {
    setCode(defaultCode);
    setJsOutput(null);
    setError(null);
  }, [toolId, defaultCode]);

  const searchId = useId();
  const secretId = useId();
  const codeId = useId();

  useEffect(() => {
    if (mode !== "keyboard") return;
    const onKey = (e: KeyboardEvent) => {
      const mods: string[] = [];
      if (e.metaKey) mods.push("Cmd");
      if (e.ctrlKey) mods.push("Ctrl");
      if (e.altKey) mods.push("Option");
      if (e.shiftKey) mods.push("Shift");
      setLastKey({ key: e.key, code: e.code, location: e.location, mods });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  useEffect(() => {
    if (mode !== "totp") return;
    let active = true;
    const refresh = async () => {
      try {
        const res = await generateTotpCode(secret);
        if (active) {
          setError(null);
          setTotp(res);
        }
      } catch (err) {
        if (active) {
          setTotp(null);
          setError(err instanceof Error ? err.message : "Invalid TOTP secret.");
        }
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [mode, secret]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.label.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q)
    );
  }, [rows, query]);

  const sysInfo = useMemo(() => {
    if (mode !== "system-info") return [];
    const scr =
      typeof window !== "undefined" ? `${window.screen.width}x${window.screen.height}` : "N/A";
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio : 1;
    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || "N/A" : "N/A";
    const plat = typeof navigator !== "undefined" ? navigator.platform || "macOS" : "Node";
    return [
      { label: "App Version", value: `Benchshelf v${APP_VERSION} (${GIT_COMMIT})` },
      { label: "Network Policy", value: "100% Local (Zero network)" },
      { label: "Platform", value: plat },
      { label: "Screen Resolution", value: `${scr} (${dpr}x DPR)` },
      { label: "CPU Threads", value: String(cores) },
      {
        label: "Color Scheme",
        value:
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? "Dark"
            : "Light",
      },
    ];
  }, [mode]);

  const liveHtmlPreview = useMemo(() => {
    if (mode !== "playground" || playgroundKind !== "html") return "";
    try {
      return markdownToCleanHtml(formatMarkdown(code)).html;
    } catch {
      return "";
    }
  }, [mode, playgroundKind, code]);

  const handleRunPlayground = () => {
    setError(null);
    if (playgroundKind === "js") {
      try {
        setJsOutput(evaluateSafeJsSnippet(code));
      } catch (err) {
        setJsOutput(null);
        setError(err instanceof Error ? err.message : "Could not run expression.");
      }
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        {mode === "table" && (
          <>
            <div>
              <StepLabel step={1} label="SEARCH & FILTER" />
              <label htmlFor={searchId} className="sr-only">
                Filter reference entries
              </label>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by code, name, or keyword..."
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
              />
            </div>
            <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              {filteredRows.map((row) => (
                <div
                  key={`${row.code}-${row.label}`}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-tint-text)]">
                        {row.code}
                      </code>
                      <span className="text-sm font-semibold text-[var(--text)]">{row.label}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">{row.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(row.code);
                      setCopiedCode(row.code);
                    }}
                    className="min-h-[36px] shrink-0 cursor-pointer rounded-lg border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                  >
                    {copiedCode === row.code ? "Copied" : "Copy"}
                  </button>
                </div>
              ))}
              {filteredRows.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-[var(--muted)]">
                  No matching entries found.
                </div>
              )}
            </div>
          </>
        )}

        {mode === "keyboard" && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <p className="text-sm text-[var(--muted)]">Press any key on your keyboard right now</p>
            {lastKey ? (
              <div className="mt-5 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--muted)]">Key</div>
                  <div className="mt-1 font-mono text-base font-bold text-[var(--text)]">
                    {lastKey.key === " " ? "Space" : lastKey.key}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--muted)]">Code</div>
                  <div className="mt-1 font-mono text-base font-bold text-[var(--text)]">
                    {lastKey.code}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--muted)]">Location</div>
                  <div className="mt-1 font-mono text-base font-bold text-[var(--text)]">
                    {lastKey.location}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--muted)]">Modifiers</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[var(--text)]">
                    {lastKey.mods.length ? lastKey.mods.join(" + ") : "None"}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-xs text-[var(--muted)]">Waiting for keydown event…</div>
            )}
          </div>
        )}

        {mode === "system-info" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sysInfo.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
              >
                <div className="text-xs text-[var(--muted)]">{item.label}</div>
                <div className="mt-1 text-sm font-semibold text-[var(--text)]">{item.value}</div>
              </div>
            ))}
          </div>
        )}

        {mode === "totp" && (
          <div className="space-y-4">
            <div>
              <StepLabel step={1} label="BASE32 SECRET" />
              <label htmlFor={secretId} className="sr-only">
                Base32 TOTP secret key
              </label>
              <input
                id={secretId}
                type="text"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 py-2 font-mono text-sm text-[var(--text)]"
              />
            </div>
            {totp && (
              <ResultBar
                headline={`2FA Code: ${totp.code}`}
                detail={`Refreshes in ${totp.secondsRemaining}s`}
                actionLabel="Copy code"
                onAction={() => void navigator.clipboard?.writeText(totp.code)}
              />
            )}
          </div>
        )}

        {mode === "playground" && (
          <div className="space-y-4">
            <div>
              <StepLabel step={1} label="SOURCE CODE" />
              <label htmlFor={codeId} className="sr-only">
                Playground code editor
              </label>
              <textarea
                id={codeId}
                rows={7}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-sm text-[var(--text)]"
              />
            </div>
            {playgroundKind === "js" && (
              <PrimaryButton onClick={handleRunPlayground}>Run safely offline</PrimaryButton>
            )}
            {playgroundKind === "css" && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <style>{`.bs-css-sandbox { ${code} }`}</style>
                <div className="bs-css-sandbox rounded-xl border border-[var(--border)] p-4 text-center text-sm">
                  Live CSS preview element
                </div>
              </div>
            )}
            {playgroundKind === "html" && liveHtmlPreview && (
              <div
                className="prose max-w-none rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text)]"
                dangerouslySetInnerHTML={{ __html: liveHtmlPreview }}
              />
            )}
            {playgroundKind === "js" && jsOutput && (
              <ResultBar
                headline="Output ready"
                detail={jsOutput}
                actionLabel="Copy output"
                onAction={() => void navigator.clipboard?.writeText(jsOutput)}
              />
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
