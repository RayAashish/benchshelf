import { useEffect, useId, useState } from "react";
import {
  buildOfflineShareSnippets,
  countSocialMetrics,
  formatHashtags,
  formatSocialCaption,
  formatSocialLineBreaks,
  organizeHashtags,
  renderSocialImageFromBlob,
  renderSocialQuoteCardImage,
  SOCIAL_IMAGE_PRESETS,
  splitThreadPosts,
} from "../engines/socialEngine";
import { createZipArchive } from "../engines/zipEngine";
import { useFileTransfer } from "../runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../runtime/fileTypes";
import { DropZone } from "./DropZone";
import { FileCard } from "./FileCard";
import { PrimaryButton } from "./PrimaryButton";
import { ResultBar } from "./ResultBar";
import { SegmentedChoice } from "./SegmentedChoice";
import { StepLabel } from "./StepLabel";
import { TextFileInputField } from "./TextFileInputField";
import { ToolLayout } from "./ToolLayout";

export type SocialToolKind =
  | "caption-formatter"
  | "hashtag-formatter"
  | "hashtags"
  | "line-break-formatter"
  | "share-link"
  | "social-count"
  | "thread-splitter"
  | "instagram-post-image"
  | "instagram-story-image"
  | "linkedin-banner-image"
  | "linkedin-post-image"
  | "profile-picture-maker"
  | "social-image-maker"
  | "social-image-resizer"
  | "x-header-image"
  | "x-post-image"
  | "youtube-banner-image"
  | "youtube-thumbnail-image";

const TEXT_SOCIAL_KINDS = new Set<string>([
  "caption-formatter",
  "hashtag-formatter",
  "hashtags",
  "line-break-formatter",
  "share-link",
  "social-count",
  "thread-splitter",
]);

export function SocialToolView({
  toolId,
  title,
  description,
}: {
  toolId: SocialToolKind;
  title: string;
  description: string;
}) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const uid = useId();
  const [error, setError] = useState<string | null>(null);

  // Text states
  const [textInput, setTextInput] = useState("");
  const [shareUrl, setShareUrl] = useState("https://example.com/notes");
  const [shareTitle, setShareTitle] = useState("Useful offline desktop guide");
  const [hashStyle, setHashStyle] = useState<"lower" | "camel">("camel");
  const [threadMax, setThreadMax] = useState("280");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Image states
  const presets = SOCIAL_IMAGE_PRESETS[toolId] ?? SOCIAL_IMAGE_PRESETS["instagram-post-image"];
  const [presetId, setPresetId] = useState(presets[0].id);
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");
  const [outFormat, setOutFormat] = useState<"png" | "jpg">("png");
  const [bgColor, setBgColor] = useState("#F7F6F3");
  const [ringColor, setRingColor] = useState("#2F5BEA");
  const [cardHeadline, setCardHeadline] = useState("Everything runs on your computer.");
  const [cardSub, setCardSub] = useState("No uploads, no accounts, works offline.");
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [outName, setOutName] = useState("social-image.png");
  const [outMime, setOutMime] = useState("image/png");
  const [outSummary, setOutSummary] = useState("");

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setOutBytes(null);
    setCopiedKey(null);
    const list = SOCIAL_IMAGE_PRESETS[toolId] ?? SOCIAL_IMAGE_PRESETS["instagram-post-image"];
    setPresetId(list[0].id);
  }, [toolId]);

  const copyText = (txt: string, key = "main") => {
    navigator.clipboard
      .writeText(txt)
      .then(() => setCopiedKey(key))
      .catch(() => {});
  };

  if (TEXT_SOCIAL_KINDS.has(toolId)) {
    const metrics = countSocialMetrics(textInput);
    const sample =
      toolId === "hashtag-formatter" || toolId === "hashtags"
        ? "photography, local first, calm design, street photography, desk setup"
        : "Every file you edit stays right on your computer.\n\nNo uploads. No cloud queues. Just fast local tools when you need them.";

    let outputBlock = "";
    let threadPosts: Array<{ index: number; total: number; post: string }> = [];
    let shareSnippets: ReturnType<typeof buildOfflineShareSnippets> = [];

    if (toolId === "caption-formatter") {
      outputBlock = formatSocialCaption(textInput, { preserveBlankLines: true }).formatted;
    } else if (toolId === "line-break-formatter") {
      outputBlock = formatSocialLineBreaks(textInput);
    } else if (toolId === "hashtag-formatter" && textInput.trim()) {
      try {
        outputBlock = formatHashtags(textInput, { style: hashStyle }).formatted;
      } catch {
        outputBlock = "";
      }
    } else if (toolId === "hashtags" && textInput.trim()) {
      try {
        const org = organizeHashtags(textInput);
        outputBlock = `Ready block (${org.uniqueCount} unique):\n${org.readyBlock}\n\nShort: ${org.grouped.short.join(" ") || "none"}\nMedium: ${org.grouped.medium.join(" ") || "none"}\nDescriptive: ${org.grouped.descriptive.join(" ") || "none"}`;
      } catch {
        outputBlock = "";
      }
    } else if (toolId === "thread-splitter" && textInput.trim()) {
      try {
        threadPosts = splitThreadPosts(textInput, Number(threadMax), true);
        outputBlock = threadPosts.map((p) => p.post).join("\n\n---\n\n");
      } catch {
        threadPosts = [];
      }
    } else if (toolId === "share-link") {
      shareSnippets = buildOfflineShareSnippets({
        pageUrl: shareUrl,
        text: shareTitle,
        emailSubject: shareTitle,
      });
      outputBlock = shareSnippets.map((s) => `${s.platform}:\n${s.href}`).join("\n\n");
    }

    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          {toolId === "share-link" ? (
            <div className="space-y-3">
              <StepLabel step={1} label="LINK DETAILS" />
              <label className="block text-xs text-[var(--muted)]">
                <span>Page URL</span>
                <input
                  type="text"
                  value={shareUrl}
                  onChange={(e) => setShareUrl(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <label className="block text-xs text-[var(--muted)]">
                <span>Share message / title</span>
                <input
                  type="text"
                  value={shareTitle}
                  onChange={(e) => setShareTitle(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <div className="space-y-2 pt-2">
                {shareSnippets.map((item) => (
                  <div
                    key={item.platform}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {item.platform}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(item.href, item.platform)}
                        className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
                      >
                        {copiedKey === item.platform ? "Copied!" : "Copy URL"}
                      </button>
                    </div>
                    <div className="mt-1 truncate font-mono text-xs text-[var(--muted)]">
                      {item.href}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div>
                <StepLabel
                  step={1}
                  label="YOUR POST DRAFT"
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setTextInput(sample)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--accent-tint-text)] hover:bg-[var(--accent-tint)]"
                    >
                      Try an example
                    </button>
                  }
                />
                <TextFileInputField
                  id={`${uid}-txt`}
                  value={textInput}
                  onChange={setTextInput}
                  placeholder="Write or paste your post, hashtags, or thread…"
                  accept={[".txt", ".md"]}
                />
              </div>

              {toolId === "hashtag-formatter" && (
                <SegmentedChoice
                  ariaLabel="Hashtag style"
                  value={hashStyle}
                  onChange={(v) => setHashStyle(v as "lower" | "camel")}
                  options={[
                    { value: "camel", label: "#CamelCase" },
                    { value: "lower", label: "#lowercase" },
                  ]}
                />
              )}

              {toolId === "thread-splitter" && (
                <SegmentedChoice
                  ariaLabel="Post length"
                  value={threadMax}
                  onChange={setThreadMax}
                  options={[
                    { value: "280", label: "X / Twitter (280)" },
                    { value: "300", label: "Bluesky (300)" },
                    { value: "500", label: "Threads / Mastodon (500)" },
                  ]}
                />
              )}

              {toolId === "social-count" && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {metrics.platforms.map((p) => (
                    <div
                      key={p.name}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3"
                    >
                      <div className="text-xs text-[var(--muted)]">{p.name}</div>
                      <div className="mt-1 text-base font-bold text-[var(--text)]">
                        {metrics.characters} / {p.limit}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {p.fits ? `${p.remaining} left` : `${Math.abs(p.remaining)} over`}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {threadPosts.length > 0 && (
                <div className="space-y-2">
                  <StepLabel step={2} label={`THREAD POSTS (${threadPosts.length})`} />
                  {threadPosts.map((tp) => (
                    <div
                      key={tp.index}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 flex items-start justify-between gap-3"
                    >
                      <p className="text-sm text-[var(--text)]">{tp.post}</p>
                      <button
                        type="button"
                        onClick={() => copyText(tp.post, String(tp.index))}
                        className="shrink-0 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
                      >
                        {copiedKey === String(tp.index) ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {outputBlock && toolId !== "social-count" && (
                <ResultBar
                  headline={`Ready (${outputBlock.length} characters)`}
                  actionLabel={copiedKey === "main" ? "Copied!" : "Copy"}
                  onAction={() => copyText(outputBlock, "main")}
                  secondaryActionLabel="Save"
                  onSecondaryAction={() =>
                    saveOutputFile(outputBlock, `${toolId}.txt`, "text/plain")
                  }
                />
              )}
            </>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Drafts stay strictly on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  // Social Quote Card Maker (text -> PNG)
  if (toolId === "social-image-maker") {
    const activePreset = presets.find((p) => p.id === presetId) ?? presets[0];
    const handleCreateCard = async () => {
      setBusy(true);
      setError(null);
      try {
        const bytes = await renderSocialQuoteCardImage({
          width: activePreset.width,
          height: activePreset.height,
          headline: cardHeadline,
          subtitle: cardSub,
          bgStart: ringColor,
          bgEnd: "#1B1B1A",
          textColor: "#FFFFFF",
        });
        setOutBytes(bytes);
        setOutName(`social-card-${activePreset.width}x${activePreset.height}.png`);
        setOutMime("image/png");
        setOutSummary(
          `Created ${activePreset.width}×${activePreset.height} graphic (${formatBytes(bytes.byteLength)})`
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not render social card.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <StepLabel step={1} label="CARD CONTENT" />
          <div className="space-y-3">
            <label className="block text-xs text-[var(--muted)]">
              <span>Headline</span>
              <input
                type="text"
                value={cardHeadline}
                onChange={(e) => setCardHeadline(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="block text-xs text-[var(--muted)]">
              <span>Subtitle</span>
              <input
                type="text"
                value={cardSub}
                onChange={(e) => setCardSub(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </label>
            <label className="block text-xs text-[var(--muted)]">
              <span>Accent color</span>
              <input
                type="color"
                value={ringColor}
                onChange={(e) => setRingColor(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--border)]"
              />
            </label>
          </div>
          <SegmentedChoice
            ariaLabel="Card size"
            value={presetId}
            onChange={setPresetId}
            options={presets.map((p) => ({ value: p.id, label: p.label }))}
          />
          <div>
            <PrimaryButton onClick={() => void handleCreateCard()} disabled={busy}>
              {busy ? "Rendering…" : "Create graphic PNG"}
            </PrimaryButton>
            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              Your file stays on this computer.
            </p>
          </div>
          {outBytes && (
            <ResultBar
              headline={outSummary}
              actionLabel="Save PNG"
              onAction={() => saveOutputFile(outBytes, outName, outMime)}
            />
          )}
        </div>
      </ToolLayout>
    );
  }

  // Social Photo Resizers / Avatar Maker
  const activePreset = presets.find((p) => p.id === presetId) ?? presets[0];

  const handleResizePhoto = async () => {
    if (!file) {
      setError("Please drop or choose a photo first.");
      return;
    }
    setBusy(true);
    setError(null);
    setOutBytes(null);
    try {
      const raw = await readToolboxFileBytes(file);
      if (toolId === "social-image-resizer") {
        const entries: Array<{ name: string; bytes: Uint8Array }> = [];
        for (const p of presets) {
          const rendered = await renderSocialImageFromBlob(raw, file.type || "image/png", {
            width: p.width,
            height: p.height,
            fit: fitMode,
            background: bgColor,
            format: outFormat,
          });
          entries.push({ name: `${p.id}-${p.width}x${p.height}.${outFormat}`, bytes: rendered });
        }
        const zip = await createZipArchive(entries, "balanced");
        setOutBytes(zip);
        setOutName("social-pack.zip");
        setOutMime("application/zip");
        setOutSummary(`Packaged ${entries.length} platform sizes (${formatBytes(zip.byteLength)})`);
      } else {
        const rendered = await renderSocialImageFromBlob(raw, file.type || "image/png", {
          width: activePreset.width,
          height: activePreset.height,
          fit: fitMode,
          background: bgColor,
          circular: toolId === "profile-picture-maker",
          borderColor: toolId === "profile-picture-maker" ? ringColor : undefined,
          format: outFormat,
        });
        setOutBytes(rendered);
        setOutName(`${toolId}-${activePreset.width}x${activePreset.height}.${outFormat}`);
        setOutMime(outFormat === "jpg" ? "image/jpeg" : "image/png");
        setOutSummary(
          `Resized to ${activePreset.width}×${activePreset.height} (${formatBytes(rendered.byteLength)})`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process that image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {file ? (
            <FileCard file={file} onReplace={setFile} accept={[".jpg", ".jpeg", ".png", ".webp"]} />
          ) : (
            <DropZone
              multiple={false}
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              onFilesSelected={(next) => next[0] && setFile(next[0])}
            />
          )}
        </div>

        <div className="space-y-3">
          <StepLabel step={2} label="PLATFORM SIZE & CROP" />
          {presets.length > 1 && toolId !== "social-image-resizer" && (
            <SegmentedChoice
              ariaLabel="Target dimension"
              value={presetId}
              onChange={setPresetId}
              options={presets.map((p) => ({ value: p.id, label: p.label }))}
            />
          )}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--muted)]">
            {toolId === "social-image-resizer"
              ? `Exports all ${presets.length} sizes (${presets.map((p) => `${p.width}×${p.height}`).join(", ")}) in one ZIP.`
              : `${activePreset.width} × ${activePreset.height} px — ${activePreset.note}`}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SegmentedChoice
              ariaLabel="Crop fit"
              value={fitMode}
              onChange={(v) => setFitMode(v as "cover" | "contain")}
              options={[
                { value: "cover", label: "Fill frame" },
                { value: "contain", label: "Fit inside" },
              ]}
            />
            <SegmentedChoice
              ariaLabel="Output format"
              value={outFormat}
              onChange={(v) => setOutFormat(v as "png" | "jpg")}
              options={[
                { value: "png", label: "PNG" },
                { value: "jpg", label: "JPG" },
              ]}
            />
          </div>
          {fitMode === "contain" && (
            <label className="block text-xs text-[var(--muted)]">
              <span>Background fill color</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)]"
              />
            </label>
          )}
          {toolId === "profile-picture-maker" && (
            <label className="block text-xs text-[var(--muted)]">
              <span>Avatar ring color</span>
              <input
                type="color"
                value={ringColor}
                onChange={(e) => setRingColor(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)]"
              />
            </label>
          )}
        </div>

        <div>
          <PrimaryButton onClick={() => void handleResizePhoto()} disabled={busy || !file}>
            {busy
              ? "Rendering…"
              : toolId === "social-image-resizer"
                ? "Create social ZIP pack"
                : "Export resized photo"}
          </PrimaryButton>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>

        {outBytes && (
          <ResultBar
            headline={outSummary}
            actionLabel="Save"
            onAction={() => saveOutputFile(outBytes, outName, outMime)}
          />
        )}
      </div>
    </ToolLayout>
  );
}
