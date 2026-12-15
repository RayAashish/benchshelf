import { useId, useState } from "react";
import {
  analyzeKeywordMatch,
  type CoverLetterInput,
  exportCoverLetterPdf,
  formatCoverLetterText,
  SAMPLE_COVER_LETTER,
} from "../engines/careerEngine";
import { formatBytes, saveOutputFile } from "../runtime/fileTypes";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { StepLabel } from "./StepLabel";
import { TextFileInputField } from "./TextFileInputField";
import { ToolLayout } from "./ToolLayout";

const EMPTY_COVER_LETTER: CoverLetterInput = {
  yourName: "",
  yourEmail: "",
  yourLocation: "",
  date: "",
  recipientName: "Hiring Team",
  companyName: "",
  roleTitle: "",
  opening: "",
  bodyParagraph: "",
  closingParagraph: "",
};

export function CoverLetterView({
  toolId,
  title,
  description,
}: {
  toolId: string;
  title: string;
  description: string;
}) {
  const [form, setForm] = useState<CoverLetterInput>(SAMPLE_COVER_LETTER);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uid = useId();

  const letterText = formatCoverLetterText(form);

  const handleExportPdf = async () => {
    setError(null);
    try {
      const bytes = await exportCoverLetterPdf(form);
      setPdfBytes(bytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export PDF.");
    }
  };

  const handleSavePdf = async () => {
    if (!pdfBytes) return;
    const slug = (form.companyName || "cover-letter").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await saveOutputFile(pdfBytes, `${slug}-cover-letter.pdf`, "application/pdf");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(letterText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const field = (id: keyof CoverLetterInput, label: string, multiline = false) => (
    <div>
      <label htmlFor={`${uid}-${id}`} className="block text-xs font-medium text-[var(--muted)]">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={`${uid}-${id}`}
          rows={3}
          value={form[id]}
          onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
          className="mt-1.5 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
        />
      ) : (
        <input
          id={`${uid}-${id}`}
          type="text"
          value={form[id]}
          onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
        />
      )}
    </div>
  );

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <StepLabel
          step={1}
          label="YOUR DETAILS"
          rightSlot={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm(SAMPLE_COVER_LETTER)}
                className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                Try an example
              </button>
              <button
                type="button"
                onClick={() => setForm(EMPTY_COVER_LETTER)}
                className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--muted)]"
              >
                Clear
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {field("yourName", "Your name")}
          {field("yourEmail", "Your email")}
          {field("yourLocation", "City, state")}
          {field("date", "Date")}
          {field("recipientName", "Recipient")}
          {field("companyName", "Company")}
        </div>
        {field("roleTitle", "Role applying for")}

        <div>
          <StepLabel step={2} label="LETTER PARAGRAPHS" />
          <div className="space-y-3">
            {field("opening", "Opening paragraph", true)}
            {field("bodyParagraph", "Experience highlights", true)}
            {field("closingParagraph", "Closing", true)}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[var(--muted)]">
              LIVE PREVIEW
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]"
            >
              {copied ? "Copied!" : "Copy text"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--text)]">
            {letterText}
          </pre>
        </div>

        <div>
          <PrimaryButton onClick={() => void handleExportPdf()}>Build clean PDF</PrimaryButton>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>

        {pdfBytes && (
          <ResultBar
            headline="Cover letter PDF is ready."
            detail={`${formatBytes(pdfBytes.byteLength)} • Letter size`}
            actionLabel="Save PDF"
            onAction={() => handleSavePdf()}
          />
        )}
      </div>
    </ToolLayout>
  );
}

const SAMPLE_RESUME =
  "Product Operations Manager with 5 years experience in roadmap planning, SQL analytics, vendor onboarding, cross-functional documentation, release checklists, stakeholder communication, and sprint retrospectives.";

const SAMPLE_JD =
  "Seeking a Product Operations Manager to coordinate roadmap planning, SQL reporting, vendor onboarding, stakeholder communication, SLA tracking, and quarterly metrics reviews.";

export function KeywordMatchView({
  toolId,
  title,
  description,
}: {
  toolId: string;
  title: string;
  description: string;
}) {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeKeywordMatch> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uid = useId();

  const handleAnalyze = () => {
    setError(null);
    try {
      setResult(analyzeKeywordMatch(resumeText, jdText));
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not match keywords.");
    }
  };

  const handleSave = async () => {
    if (!result) return;
    const text = [
      `Keyword Match Score: ${result.scorePercent}% (${result.matched.length}/${result.totalKeywords})`,
      `Matched: ${result.matched.join(", ")}`,
      `Missing: ${result.missing.join(", ")}`,
    ].join("\n");
    await saveOutputFile(text, "keyword-match-report.txt", "text/plain");
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <StepLabel
          step={1}
          label="YOUR RESUME"
          rightSlot={
            <button
              type="button"
              onClick={() => {
                setResumeText(SAMPLE_RESUME);
                setJdText(SAMPLE_JD);
                setError(null);
              }}
              className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Try an example
            </button>
          }
        />

        <TextFileInputField
          id={`${uid}-resume`}
          value={resumeText}
          onChange={setResumeText}
          placeholder="Paste your resume text or load a .txt / .md file…"
          accept={[".txt", ".md"]}
        />

        <div>
          <StepLabel step={2} label="JOB DESCRIPTION" />
          <TextFileInputField
            id={`${uid}-jd`}
            value={jdText}
            onChange={setJdText}
            placeholder="Paste the job posting requirements…"
            accept={[".txt", ".md"]}
          />
        </div>

        <div>
          <PrimaryButton onClick={handleAnalyze}>Compare keywords</PrimaryButton>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="text-xs text-[var(--muted)]">Match score</div>
                <div className="mt-1 text-2xl font-bold text-[var(--text)]">
                  {result.scorePercent}%
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="text-xs text-[var(--muted)]">Matched</div>
                <div className="mt-1 text-2xl font-bold text-[var(--text)]">
                  {result.matched.length}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="text-xs text-[var(--muted)]">Missing</div>
                <div className="mt-1 text-2xl font-bold text-[var(--text)]">
                  {result.missing.length}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div>
                <div className="text-xs font-semibold text-[var(--muted)]">MATCHED KEYWORDS</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.matched.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-lg border border-[var(--success-border)] bg-[var(--success-surface)] px-2.5 py-1 text-xs font-medium text-[var(--success-text)]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--muted)]">MISSING FROM RESUME</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.missing.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <ResultBar
              headline={`${result.scorePercent}% keyword overlap`}
              detail={`${result.matched.length} of ${result.totalKeywords} key terms matched (${result.resumeWordCount} words in resume)`}
              actionLabel="Save report"
              onAction={() => handleSave()}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
