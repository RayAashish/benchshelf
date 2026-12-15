import { useEffect, useMemo, useState } from "react";
import { formatBytes } from "../runtime/fileTypes";

interface BeforeAfterPreviewProps {
  beforeBytes: Uint8Array;
  beforeMime?: string;
  afterBytes: Uint8Array;
  afterMime?: string;
  beforeMeta?: string;
  afterMeta?: string;
}

function createBlobUrl(bytes: Uint8Array, mime: string): string | null {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return null;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return URL.createObjectURL(new Blob([copy.buffer], { type: mime }));
}

export function BeforeAfterPreview({
  beforeBytes,
  beforeMime = "image/jpeg",
  afterBytes,
  afterMime = "image/jpeg",
  beforeMeta,
  afterMeta,
}: BeforeAfterPreviewProps) {
  const [splitPercent, setSplitPercent] = useState(50);

  const beforeUrl = useMemo(
    () => createBlobUrl(beforeBytes, beforeMime),
    [beforeBytes, beforeMime]
  );
  const afterUrl = useMemo(() => createBlobUrl(afterBytes, afterMime), [afterBytes, afterMime]);

  useEffect(() => {
    return () => {
      if (beforeUrl && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(beforeUrl);
      if (afterUrl && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(afterUrl);
    };
  }, [beforeUrl, afterUrl]);

  if (!beforeUrl || !afterUrl) return null;

  return (
    <section
      aria-label="Before and after preview"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span>
          <strong className="text-[var(--text)]">Before:</strong>{" "}
          {formatBytes(beforeBytes.byteLength)}
          {beforeMeta ? ` (${beforeMeta})` : ""}
        </span>
        <span>
          <strong className="text-[var(--text)]">After:</strong>{" "}
          {formatBytes(afterBytes.byteLength)}
          {afterMeta ? ` (${afterMeta})` : ""}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]">
        <img
          src={afterUrl}
          alt="Processed output preview"
          className="block max-h-[300px] w-full object-contain"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt="Original input preview"
            className="block max-h-[300px] w-full object-contain"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[var(--accent)]"
          style={{ left: `${splitPercent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-3">
        <label htmlFor="before-after-slider" className="text-xs font-medium text-[var(--muted)]">
          Compare
        </label>
        <input
          id="before-after-slider"
          type="range"
          min={0}
          max={100}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Before and after comparison slider"
          className="h-2 flex-1 cursor-pointer accent-[var(--accent)]"
        />
        <span className="w-16 text-right text-xs text-[var(--muted)]">{splitPercent}%</span>
      </div>
    </section>
  );
}
