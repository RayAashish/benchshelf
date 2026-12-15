import { useState } from "react";
import { generateResumePdf, type ResumeExperience } from "../../../core/engines/documentPdfEngine";
import { formatBytes, saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

function ResumeView() {
  const [fullName, setFullName] = useState("Alex Morgan");
  const [headline, setHeadline] = useState("Product Designer");
  const [email, setEmail] = useState("alex@example.com");
  const [phone, setPhone] = useState("+1 555-0100");
  const [location, setLocation] = useState("Portland, OR");
  const [summary, setSummary] = useState(
    "Calm, detail-oriented designer with 6 years building simple desktop and web tools."
  );
  const [experiences, setExperiences] = useState<ResumeExperience[]>([
    {
      role: "Senior Product Designer",
      company: "Northwind Software",
      period: "2022 – Present",
      highlights:
        "Led redesign of core editor, reducing onboarding time by 35%\nBuilt accessible light and dark design system",
    },
  ]);
  const [education, setEducation] = useState("B.S. Human-Computer Interaction, State University");
  const [skills, setSkills] = useState(
    "UI Design, Design Systems, Accessibility, Prototyping, TypeScript"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);

  const updateExp = (idx: number, patch: Partial<ResumeExperience>) => {
    setPdfBytes(null);
    setExperiences((prev) => prev.map((ex, i) => (i === idx ? { ...ex, ...patch } : ex)));
  };

  const handleBuild = async () => {
    setLoading(true);
    setError(null);
    try {
      const bytes = await generateResumePdf({
        fullName,
        headline,
        email,
        phone,
        location,
        summary,
        skills,
        education,
        experiences,
      });
      setPdfBytes(bytes);
    } catch (err) {
      setPdfBytes(null);
      setError(err instanceof Error ? err.message : "Could not generate résumé PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="CONTACT DETAILS" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="res-name"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Full name
              </label>
              <input
                id="res-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setPdfBytes(null);
                  setFullName(e.target.value);
                }}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="res-head"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Title / Role
              </label>
              <input
                id="res-head"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="res-email"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Email
              </label>
              <input
                id="res-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label
                htmlFor="res-loc"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Location
              </label>
              <input
                id="res-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="res-phone"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Phone
              </label>
              <input
                id="res-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        <div>
          <StepLabel step={2} label="SUMMARY AND EXPERIENCE" />
          <div className="space-y-4">
            <div>
              <label
                htmlFor="res-sum"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Short summary
              </label>
              <textarea
                id="res-sum"
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
              />
            </div>

            {experiences.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    aria-label={`Experience ${idx + 1} role`}
                    type="text"
                    value={exp.role}
                    onChange={(e) => updateExp(idx, { role: e.target.value })}
                    placeholder="Role"
                    className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                  <input
                    aria-label={`Experience ${idx + 1} company`}
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateExp(idx, { company: e.target.value })}
                    placeholder="Company"
                    className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                  <input
                    aria-label={`Experience ${idx + 1} period`}
                    type="text"
                    value={exp.period}
                    onChange={(e) => updateExp(idx, { period: e.target.value })}
                    placeholder="2022 – Present"
                    className="min-h-[44px] rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                </div>
                <textarea
                  aria-label={`Experience ${idx + 1} highlights`}
                  rows={3}
                  value={exp.highlights}
                  onChange={(e) => updateExp(idx, { highlights: e.target.value })}
                  placeholder="One bullet per line..."
                  className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setExperiences((prev) => [
                  ...prev,
                  { role: "", company: "", period: "", highlights: "" },
                ])
              }
              className="min-h-[44px] w-full cursor-pointer rounded-xl border border-dashed border-[var(--input-border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              + Add another role
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="res-edu"
                  className="mb-1 block text-xs font-medium text-[var(--muted)]"
                >
                  Education
                </label>
                <input
                  id="res-edu"
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
              <div>
                <label
                  htmlFor="res-skills"
                  className="mb-1 block text-xs font-medium text-[var(--muted)]"
                >
                  Skills
                </label>
                <input
                  id="res-skills"
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            </div>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleBuild()} loading={loading}>
          Export Résumé PDF
        </PrimaryButton>

        {pdfBytes && (
          <ResultBar
            headline="Done. Clean ATS-friendly résumé PDF ready"
            detail={formatBytes(pdfBytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(pdfBytes, "resume.pdf", "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "resume",
  name: "Résumé Layout",
  category: "career",
  description: "Format a clean, readable single-page résumé PDF completely offline.",
  status: "ready",
  keywords: ["resume", "cv", "career", "pdf", "job", "ats", "layout"],
  guide: {
    whatItDoes:
      "Formats your work history, skills, and education into a clean single-column ATS-friendly PDF résumé.",
    steps: [
      "Fill in your contact details, summary, experience, education, and skills.",
      "Pick a clean typography spacing option if needed.",
      "Press Create PDF résumé and save your copy.",
    ],
    tips: [
      "Single-column text layouts parse cleanly in automated job application systems.",
      "Keep bullet points short and action-oriented.",
    ],
    goodToKnow: "Your personal contact info never leaves your computer.",
  },

  component: ResumeView,
};

export default tool;
