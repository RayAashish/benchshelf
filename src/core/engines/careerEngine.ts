import { convertTextToPdf } from "./documentToPdfEngine";

export interface CoverLetterInput {
  yourName: string;
  yourEmail: string;
  yourLocation: string;
  date: string;
  recipientName: string;
  companyName: string;
  roleTitle: string;
  opening: string;
  bodyParagraph: string;
  closingParagraph: string;
}

export const SAMPLE_COVER_LETTER: CoverLetterInput = {
  yourName: "Jordan Patel",
  yourEmail: "jordan.patel@example.com",
  yourLocation: "Portland, OR",
  date: "March 15, 2026",
  recipientName: "Hiring Team",
  companyName: "Northwind Studio",
  roleTitle: "Product Operations Coordinator",
  opening:
    "I am writing to apply for the Product Operations Coordinator role at Northwind Studio. Over the past four years, I have helped cross-functional product teams ship cleaner releases and keep documentation dependable.",
  bodyParagraph:
    "In my recent role, I redesigned our weekly release checklist and vendor onboarding templates, cutting turnaround delays by 32%. I enjoy building calm, practical workflows that make day-to-day work easier for everyone on the team.",
  closingParagraph:
    "Thank you for your time and consideration. I would welcome the chance to discuss how my background could support Northwind Studio.",
};

export function formatCoverLetterText(input: CoverLetterInput): string {
  const headerLines = [
    input.yourName.trim(),
    [input.yourEmail.trim(), input.yourLocation.trim()].filter(Boolean).join(" • "),
    input.date.trim(),
  ].filter(Boolean);

  const recipientLines = [
    input.recipientName.trim() || "Hiring Team",
    input.companyName.trim(),
    input.roleTitle.trim() ? `Re: ${input.roleTitle.trim()}` : "",
  ].filter(Boolean);

  return [
    headerLines.join("\n"),
    "",
    recipientLines.join("\n"),
    "",
    `Dear ${input.recipientName.trim() || "Hiring Team"},`,
    "",
    input.opening.trim(),
    "",
    input.bodyParagraph.trim(),
    "",
    input.closingParagraph.trim(),
    "",
    "Sincerely,",
    input.yourName.trim() || "Applicant",
  ]
    .filter((section, idx, arr) => !(section === "" && arr[idx - 1] === ""))
    .join("\n");
}

export async function exportCoverLetterPdf(input: CoverLetterInput): Promise<Uint8Array> {
  const text = formatCoverLetterText(input);
  if (!text.trim()) {
    throw new Error("Please fill in your cover letter before exporting a PDF.");
  }
  const res = await convertTextToPdf(text, {
    title: `${input.yourName || "Cover Letter"} — ${input.roleTitle || "Application"}`,
    pageSize: "letter",
    fontSize: 11,
  });
  return res.bytes;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "you",
  "your",
  "our",
  "are",
  "was",
  "were",
  "will",
  "have",
  "has",
  "had",
  "not",
  "but",
  "all",
  "any",
  "can",
  "who",
  "what",
  "when",
  "where",
  "how",
  "more",
  "most",
  "into",
  "over",
  "also",
  "such",
  "than",
  "then",
  "about",
  "role",
  "team",
  "work",
  "years",
  "year",
  "experience",
  "including",
  "ability",
  "skills",
  "strong",
  "excellent",
  "knowledge",
  "required",
  "preferred",
  "using",
  "across",
  "within",
  "join",
  "help",
  "looking",
  "candidate",
  "responsibilities",
  "qualifications",
  "must",
  "plus",
  "good",
  "well",
  "high",
  "new",
  "make",
  "both",
  "one",
  "two",
  "three",
]);

function normalizeKeywordTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));
}

export interface KeywordMatchResult {
  scorePercent: number;
  matched: string[];
  missing: string[];
  totalKeywords: number;
  resumeWordCount: number;
}

export function analyzeKeywordMatch(
  resumeText: string,
  jobDescriptionText: string
): KeywordMatchResult {
  if (!resumeText.trim() || !jobDescriptionText.trim()) {
    throw new Error("Paste both your resume text and the job description to compare.");
  }

  const jdTokens = normalizeKeywordTokens(jobDescriptionText);
  const resumeTokenSet = new Set(normalizeKeywordTokens(resumeText));
  const resumeLower = resumeText.toLowerCase();

  const counts = new Map<string, number>();
  for (const token of jdTokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  // Pick top up to 35 unique JD keywords sorted by frequency then length
  const rankedKeywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 35)
    .map(([word]) => word);

  if (rankedKeywords.length === 0) {
    throw new Error("Could not extract clear keywords from the job description.");
  }

  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of rankedKeywords) {
    if (resumeTokenSet.has(kw) || resumeLower.includes(kw)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const scorePercent = Math.round((matched.length / rankedKeywords.length) * 100);
  const resumeWordCount = resumeText.trim().split(/\s+/).length;

  return {
    scorePercent,
    matched,
    missing,
    totalKeywords: rankedKeywords.length,
    resumeWordCount,
  };
}
