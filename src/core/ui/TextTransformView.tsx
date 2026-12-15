import { useId, useMemo, useState } from "react";
import { saveOutputFile } from "../runtime/fileTypes";
import { MoreOptions } from "./MoreOptions";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice, type SegmentedOption } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { TextFileInputField } from "./TextFileInputField";
import { ToolLayout } from "./ToolLayout";

export interface ParamFieldDef {
  id: string;
  label: string;
  type: "text" | "number" | "password" | "checkbox";
  defaultValue: string | number | boolean;
  placeholder?: string;
  advanced?: boolean;
}

export interface TextTransformResult {
  output: string;
  summary?: string;
  detail?: string;
  stats?: Array<{ label: string; value: string | number }>;
  previewSvg?: string;
  previewHtml?: string;
}

export interface TextTransformViewProps {
  toolId: string;
  title: string;
  description: string;
  actionLabel: string;
  inputLabel?: string;
  inputPlaceholder?: string;
  exampleInput?: string;
  secondaryInputLabel?: string;
  secondaryPlaceholder?: string;
  exampleSecondaryInput?: string;
  accept?: string[];
  monospace?: boolean;
  allowEmptyPrimaryInput?: boolean;
  outputExt?: string;
  outputMime?: string;
  noticeText?: string;
  presets?: SegmentedOption<string>[];
  defaultPreset?: string;
  presetLabel?: string;
  paramFields?: ParamFieldDef[];
  run: (args: {
    input: string;
    secondaryInput: string;
    preset: string;
    params: Record<string, string | number | boolean>;
  }) => TextTransformResult | Promise<TextTransformResult>;
}

/**
 * Shared step-based view for pure local text, data, and developer tools.
 * Supports file loading/drag-drop, "Try an example", segmented presets,
 * secondary comparison/search inputs, inline SVG/HTML previews, Copy, and Save.
 */
export function TextTransformView({
  toolId,
  title,
  description,
  actionLabel,
  inputLabel = "YOUR INPUT",
  inputPlaceholder = "Paste text here or load a file...",
  exampleInput = "",
  secondaryInputLabel,
  secondaryPlaceholder = "Second input...",
  exampleSecondaryInput = "",
  accept = [".txt"],
  monospace = true,
  allowEmptyPrimaryInput = false,
  outputExt = "txt",
  outputMime = "text/plain",
  noticeText,
  presets,
  defaultPreset,
  presetLabel = "MODE",
  paramFields = [],
  run,
}: TextTransformViewProps) {
  const [input, setInput] = useState("");
  const [secondaryInput, setSecondaryInput] = useState("");
  const [preset, setPreset] = useState(defaultPreset ?? presets?.[0]?.value ?? "default");
  const [params, setParams] = useState<Record<string, string | number | boolean>>(() =>
    Object.fromEntries(paramFields.map((f) => [f.id, f.defaultValue]))
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TextTransformResult | null>(null);
  const [copied, setCopied] = useState(false);

  const inputId = useId();
  const secondaryId = useId();

  const basicFields = useMemo(() => paramFields.filter((f) => !f.advanced), [paramFields]);
  const advancedFields = useMemo(() => paramFields.filter((f) => f.advanced), [paramFields]);

  const handleRun = async () => {
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const res = await run({ input, secondaryInput, preset, params });
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not process that input.");
    } finally {
      setBusy(false);
    }
  };

  const handleTryExample = () => {
    setError(null);
    setResult(null);
    if (exampleInput) setInput(exampleInput);
    if (exampleSecondaryInput) setSecondaryInput(exampleSecondaryInput);
  };

  const handleCopy = async () => {
    if (!result?.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const renderField = (field: ParamFieldDef) => {
    const val = params[field.id] ?? field.defaultValue;
    if (field.type === "checkbox") {
      return (
        <label
          key={field.id}
          className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]"
        >
          <input
            type="checkbox"
            checked={Boolean(val)}
            onChange={(e) => setParams((p) => ({ ...p, [field.id]: e.target.checked }))}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>{field.label}</span>
        </label>
      );
    }
    return (
      <div key={field.id}>
        <label
          htmlFor={`${inputId}-${field.id}`}
          className="block text-xs font-medium text-[var(--muted)]"
        >
          {field.label}
        </label>
        <input
          id={`${inputId}-${field.id}`}
          type={field.type}
          value={String(val)}
          placeholder={field.placeholder}
          onChange={(e) =>
            setParams((p) => ({
              ...p,
              [field.id]: field.type === "number" ? Number(e.target.value) : e.target.value,
            }))
          }
          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
        />
      </div>
    );
  };

  const stepNum = presets || basicFields.length > 0 ? 2 : null;

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        {noticeText && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--muted)]">
            {noticeText}
          </div>
        )}

        <div>
          <StepLabel
            step={1}
            label={inputLabel}
            rightSlot={
              exampleInput ? (
                <button
                  type="button"
                  onClick={handleTryExample}
                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[var(--accent-tint-text)] hover:bg-[var(--accent-tint)]"
                >
                  Try an example
                </button>
              ) : undefined
            }
          />
          {!allowEmptyPrimaryInput && (
            <TextFileInputField
              id={inputId}
              value={input}
              onChange={(next) => {
                setInput(next);
                setError(null);
              }}
              placeholder={inputPlaceholder}
              accept={accept}
              monospace={monospace}
              rows={6}
            />
          )}
          {secondaryInputLabel && (
            <div className="mt-4">
              <label
                htmlFor={secondaryId}
                className="mb-1.5 block text-xs font-medium text-[var(--muted)]"
              >
                {secondaryInputLabel}
              </label>
              <textarea
                id={secondaryId}
                rows={4}
                value={secondaryInput}
                onChange={(e) => setSecondaryInput(e.target.value)}
                placeholder={secondaryPlaceholder}
                className={`w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] ${monospace ? "font-mono" : ""}`}
              />
            </div>
          )}
        </div>

        {(stepNum !== null || advancedFields.length > 0) && (
          <div className="space-y-4">
            {stepNum !== null && <StepLabel step={stepNum} label={presetLabel} />}
            {presets && presets.length > 0 && (
              <SegmentedChoice
                ariaLabel={presetLabel}
                options={presets}
                value={preset}
                onChange={(next) => {
                  setPreset(next);
                  setError(null);
                }}
              />
            )}
            {basicFields.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {basicFields.map(renderField)}
              </div>
            )}
            {advancedFields.length > 0 && (
              <MoreOptions>
                <div className="space-y-3">{advancedFields.map(renderField)}</div>
              </MoreOptions>
            )}
          </div>
        )}

        <PrimaryButton
          disabled={!allowEmptyPrimaryInput && !input.trim()}
          loading={busy}
          onClick={() => void handleRun()}
        >
          {actionLabel}
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            {result.stats && result.stats.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {result.stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
                  >
                    <div className="text-xs text-[var(--muted)]">{st.label}</div>
                    <div className="mt-0.5 text-base font-bold text-[var(--text)]">{st.value}</div>
                  </div>
                ))}
              </div>
            )}

            <ResultBar
              headline={result.summary || "Done."}
              detail={result.detail}
              actionLabel={copied ? "Copied!" : "Copy"}
              onAction={() => void handleCopy()}
              secondaryActionLabel="Save"
              onSecondaryAction={() =>
                void saveOutputFile(
                  result.previewSvg ?? result.output,
                  `${toolId}-output.${outputExt}`,
                  outputMime
                )
              }
            />

            {result.previewSvg && (
              <div
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3"
                dangerouslySetInnerHTML={{ __html: result.previewSvg }}
              />
            )}

            {result.previewHtml && (
              <div
                className="prose max-w-none rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text)]"
                dangerouslySetInnerHTML={{ __html: result.previewHtml }}
              />
            )}

            <div>
              <label htmlFor={`${inputId}-out`} className="sr-only">
                Output result
              </label>
              <textarea
                id={`${inputId}-out`}
                readOnly
                rows={8}
                value={result.output}
                className={`w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm text-[var(--text)] ${monospace ? "font-mono" : ""}`}
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
