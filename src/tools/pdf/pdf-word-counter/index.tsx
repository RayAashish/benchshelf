import { useEffect, useState } from "react";
import { extractPdfText } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export function countWordsInPdfText(pages: string[]): {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  avgWordsPerPage: number;
} {
  const joined = pages.join(" ").trim();
  const words = joined ? joined.split(/\s+/).filter(Boolean).length : 0;
  const characters = joined.length;
  const charactersNoSpaces = joined.replace(/\s+/g, "").length;
  const avgWordsPerPage = pages.length > 0 ? Math.round(words / pages.length) : 0;
  return { words, characters, charactersNoSpaces, avgWordsPerPage };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    pageCount: number;
    words: number;
    characters: number;
    charactersNoSpaces: number;
    avgWordsPerPage: number;
    perPage: Array<{ page: number; words: number }>;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setStats(null);
    setError(null);
  }, [file]);

  const handleCount = async () => {
    if (!file) {
      setError("Please drop a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const parsed = await extractPdfText(raw);
      const totals = countWordsInPdfText(parsed.pages);
      setStats({
        pageCount: parsed.pageCount,
        ...totals,
        perPage: parsed.pages.map((txt, i) => ({
          page: i + 1,
          words: txt ? txt.split(/\s+/).filter(Boolean).length : 0,
        })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not count words in that PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to count words"
              subtitle="Counts embedded text cleanly offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleCount()} loading={loading} disabled={!file}>
          Count words in PDF
        </PrimaryButton>

        {stats && (
          <div className="space-y-4">
            <ResultBar
              headline={`${stats.words.toLocaleString()} words across ${stats.pageCount} ${stats.pageCount === 1 ? "page" : "pages"}`}
              detail={`${stats.characters.toLocaleString()} chars · ~${stats.avgWordsPerPage} words/page`}
              actionLabel="Save JSON"
              onAction={() =>
                void saveOutputFile(
                  new TextEncoder().encode(JSON.stringify(stats, null, 2)),
                  "pdf-word-count.json",
                  "application/json"
                )
              }
            />
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="text-xs text-[var(--muted)]">Words</div>
                <div className="font-semibold text-[var(--text)]">
                  {stats.words.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="text-xs text-[var(--muted)]">Characters</div>
                <div className="font-semibold text-[var(--text)]">
                  {stats.characters.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="text-xs text-[var(--muted)]">No spaces</div>
                <div className="font-semibold text-[var(--text)]">
                  {stats.charactersNoSpaces.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="text-xs text-[var(--muted)]">Words / page</div>
                <div className="font-semibold text-[var(--text)]">{stats.avgWordsPerPage}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-word-counter",
  name: "PDF Word Counter",
  category: "pdf",
  description: "Count total words, characters, and per-page averages inside any PDF offline.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf word count", "count words pdf", "character count pdf"],
  guide: {
    whatItDoes:
      "Extracts selectable text across every PDF page locally and counts total words, characters, and page averages.",
    steps: [
      "Drop a PDF report, essay, or manuscript.",
      "Click Count words in PDF.",
      "Review totals or save a per-page JSON summary.",
    ],
    tips: ["Great for checking page or length budgets on exported academic and grant PDFs."],
    goodToKnow:
      "Image-only scanned PDFs show 0 words until text is extracted via Image to Text (OCR).",
  },
  component: View,
};

export default tool;
