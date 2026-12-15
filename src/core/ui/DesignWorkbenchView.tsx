import { useEffect, useId, useMemo, useState } from "react";
import {
  buildBorderRadiusCss,
  buildBoxShadowCss,
  buildCssButtonStyles,
  buildGlassmorphismCss,
  buildNeoBrutalismCss,
  buildNeumorphismCss,
  buildTextShadowCss,
  calculateDisplayDpi,
  calculateResponsiveFontClamp,
  calculateSpacingScale,
  calculateTypeScale,
  checkWcagContrast,
  CURATED_FONT_PAIRINGS,
  generateColorPalette,
  generateCssBlob,
  generateCssNoise,
  inspectFontBytes,
  inspectSvgMarkup,
  optimizeSvgMarkup,
  type PaletteHarmony,
} from "../engines/designEngine";
import { convertSvgBytesToImage } from "../engines/imageEffectsEngine";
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

export type DesignToolKind =
  | "border-radius"
  | "contrast-checker"
  | "css-blob-generator"
  | "css-button-generator"
  | "css-noise-generator"
  | "css-shadow"
  | "shadow"
  | "dpi-calculator"
  | "font-inspector"
  | "font-pairing"
  | "glassmorphism-generator"
  | "neo-brutalism-generator"
  | "neumorphism-generator"
  | "palette-generator"
  | "responsive-font-calculator"
  | "spacing-calculator"
  | "svg-inspector"
  | "svg-optimizer"
  | "svg-tools"
  | "text-shadow-generator"
  | "type-scale";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">\n  <!-- Sample calm icon -->\n  <rect x="12" y="12" width="96" height="96" rx="22" fill="#EAEFFE" stroke="#2F5BEA" stroke-width="4" />\n  <circle cx="60" cy="60" r="22" fill="#2F5BEA" />\n</svg>`;

export function DesignWorkbenchView({
  toolId,
  title,
  description,
  accepts,
}: {
  toolId: DesignToolKind;
  title: string;
  description: string;
  accepts?: string[];
}) {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const uid = useId();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [tl, setTl] = useState(16);
  const [tr, setTr] = useState(16);
  const [br, setBr] = useState(16);
  const [bl, setBl] = useState(16);
  const [radiusUnit, setRadiusUnit] = useState<"px" | "%">("px");

  const [shX, setShX] = useState(0);
  const [shY, setShY] = useState(14);
  const [shBlur, setShBlur] = useState(32);
  const [shSpread, setShSpread] = useState(-6);
  const [shOpacity, setShOpacity] = useState(0.2);
  const [shColor, setShColor] = useState("#1B1B1A");
  const [shInset, setShInset] = useState(false);

  const [glassBlur, setGlassBlur] = useState(14);
  const [glassAlpha, setGlassAlpha] = useState(0.25);
  const [glassBorderAlpha, setGlassBorderAlpha] = useState(0.45);
  const [baseHex, setBaseHex] = useState("#2F5BEA");
  const [secondaryHex, setSecondaryHex] = useState("#FFFFFF");
  const [btnLabel, setBtnLabel] = useState("Continue");
  const [btnPadX, setBtnPadX] = useState(20);
  const [btnRadius, setBtnRadius] = useState(12);
  const [blobSeed, setBlobSeed] = useState(42);
  const [blobPoints, setBlobPoints] = useState(8);
  const [blobVariance, setBlobVariance] = useState(25);
  const [noiseFreq, setNoiseFreq] = useState(0.8);
  const [noiseOctaves, setNoiseOctaves] = useState(3);
  const [noiseOpacity, setNoiseOpacity] = useState(0.18);
  const [neuDist, setNeuDist] = useState(10);
  const [neuConcave, setNeuConcave] = useState(false);
  const [brutWidth, setBrutWidth] = useState(3);
  const [brutOffset, setBrutOffset] = useState(6);

  const [harmony, setHarmony] = useState<PaletteHarmony>("tailwind-scale");
  const [typeBase, setTypeBase] = useState(16);
  const [typeRatio, setTypeRatio] = useState(1.25);
  const [spaceBase, setSpaceBase] = useState(8);
  const [minFontPx, setMinFontPx] = useState(16);
  const [maxFontPx, setMaxFontPx] = useState(36);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);
  const [dpiW, setDpiW] = useState(2560);
  const [dpiH, setDpiH] = useState(1600);
  const [dpiDiag, setDpiDiag] = useState(13.3);
  const [targetDpi, setTargetDpi] = useState(300);
  const [pairingIdx, setPairingIdx] = useState(0);

  const [fontReport, setFontReport] = useState<ReturnType<typeof inspectFontBytes> | null>(null);
  const [svgInput, setSvgInput] = useState(SAMPLE_SVG);
  const [svgOutBytes, setSvgOutBytes] = useState<Uint8Array | null>(null);
  const [svgOutName, setSvgOutName] = useState("graphic.svg");
  const [svgOutMime, setSvgOutMime] = useState("image/svg+xml");
  const [svgExportScale, setSvgExportScale] = useState("2");

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setError(null);
    setCopied(false);
    setSvgOutBytes(null);
    if (toolId === "neumorphism-generator") setBaseHex("#EAE8E2");
    else if (toolId === "neo-brutalism-generator") {
      setBaseHex("#FFE156");
      setSecondaryHex("#1B1B1A");
    } else if (toolId === "contrast-checker") {
      setBaseHex("#1B1B1A");
      setSecondaryHex("#F7F6F3");
    } else {
      setBaseHex("#2F5BEA");
      setSecondaryHex("#FFFFFF");
    }
  }, [toolId]);

  const codeSnippet = useMemo(() => {
    try {
      switch (toolId) {
        case "border-radius":
          return buildBorderRadiusCss(tl, tr, br, bl, radiusUnit).css;
        case "css-shadow":
        case "shadow":
          return buildBoxShadowCss([
            {
              offsetX: shX,
              offsetY: shY,
              blur: shBlur,
              spread: shSpread,
              color: shColor,
              opacity: shOpacity,
              inset: shInset,
            },
          ]).css;
        case "text-shadow-generator":
          return buildTextShadowCss({
            offsetX: shX,
            offsetY: shY,
            blur: shBlur,
            color: shColor,
            opacity: shOpacity,
          }).css;
        case "glassmorphism-generator":
          return buildGlassmorphismCss({
            blur: glassBlur,
            opacity: glassAlpha,
            borderOpacity: glassBorderAlpha,
            tintColor: secondaryHex,
          }).css;
        case "neumorphism-generator":
          return buildNeumorphismCss({
            baseColor: baseHex,
            distance: neuDist,
            blur: neuDist * 2,
            intensity: 0.16,
            concave: neuConcave,
          }).css;
        case "neo-brutalism-generator":
          return buildNeoBrutalismCss({
            background: baseHex,
            borderColor: secondaryHex,
            borderWidth: brutWidth,
            offsetX: brutOffset,
            offsetY: brutOffset,
            radius: btnRadius,
          }).css;
        case "css-button-generator": {
          const btn = buildCssButtonStyles({
            label: btnLabel,
            bgColor: baseHex,
            textColor: secondaryHex,
            paddingY: 12,
            paddingX: btnPadX,
            radius: btnRadius,
            fontSize: 15,
          });
          return `${btn.html}\n\n<style>\n${btn.css}\n</style>`;
        }
        case "css-blob-generator":
          return `${generateCssBlob({ seed: blobSeed, points: blobPoints, variance: blobVariance, color: baseHex }).borderRadiusCss}\n\n${generateCssBlob({ seed: blobSeed, points: blobPoints, variance: blobVariance, color: baseHex }).svgMarkup}`;
        case "css-noise-generator":
          return generateCssNoise({
            baseFrequency: noiseFreq,
            octaves: noiseOctaves,
            opacity: noiseOpacity,
          }).css;
        case "palette-generator":
          return generateColorPalette(baseHex, harmony).cssVariables;
        case "responsive-font-calculator":
          return calculateResponsiveFontClamp({
            minFontPx,
            maxFontPx,
            minViewportPx: minVw,
            maxViewportPx: maxVw,
          }).css;
        case "type-scale":
          return `:root {\n${calculateTypeScale({ basePx: typeBase, ratio: typeRatio })
            .map((r) => `  --${r.token}: ${r.rem}rem; /* ${r.px}px */`)
            .join("\n")}\n}`;
        case "spacing-calculator":
          return `:root {\n${calculateSpacingScale(spaceBase)
            .map((r) => `  --${r.token}: ${r.px}px; /* ${r.rem}rem */`)
            .join("\n")}\n}`;
        case "font-pairing": {
          const pair = CURATED_FONT_PAIRINGS[pairingIdx] ?? CURATED_FONT_PAIRINGS[0];
          return `h1, h2 { font-family: ${pair.headingFont}; font-weight: ${pair.headingWeight}; }\nbody { font-family: ${pair.bodyFont}; }`;
        }
        default:
          return "";
      }
    } catch {
      return "";
    }
  }, [
    toolId,
    tl,
    tr,
    br,
    bl,
    radiusUnit,
    shX,
    shY,
    shBlur,
    shSpread,
    shOpacity,
    shColor,
    shInset,
    glassBlur,
    glassAlpha,
    glassBorderAlpha,
    secondaryHex,
    baseHex,
    neuDist,
    neuConcave,
    brutWidth,
    brutOffset,
    btnRadius,
    btnLabel,
    btnPadX,
    blobSeed,
    blobPoints,
    blobVariance,
    noiseFreq,
    noiseOctaves,
    noiseOpacity,
    harmony,
    minFontPx,
    maxFontPx,
    minVw,
    maxVw,
    typeBase,
    typeRatio,
    spaceBase,
    pairingIdx,
  ]);

  const handleCopy = async (txt: string) => {
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleInspectFont = async (picked: ToolboxFile) => {
    setFile(picked);
    setError(null);
    setFontReport(null);
    try {
      const bytes = await readToolboxFileBytes(picked);
      setFontReport(inspectFontBytes(bytes));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read font metadata.");
    }
  };

  const handleRunSvgAction = async () => {
    setError(null);
    try {
      if (toolId === "svg-optimizer") {
        const res = optimizeSvgMarkup(svgInput);
        setSvgInput(res.optimized);
        setSvgOutBytes(new TextEncoder().encode(res.optimized));
        setSvgOutName("optimized.svg");
        setSvgOutMime("image/svg+xml");
      } else if (toolId === "svg-tools") {
        const scale = Number(svgExportScale) || 2;
        const sizePx = Math.round(128 * scale);
        const png = await convertSvgBytesToImage(svgInput, {
          format: "png",
          width: sizePx,
          height: sizePx,
        });
        setSvgOutBytes(png.bytes);
        setSvgOutName(`svg-render-${png.width}x${png.height}.png`);
        setSvgOutMime("image/png");
      } else if (toolId === "svg-inspector") {
        const info = inspectSvgMarkup(svgInput);
        const summary = JSON.stringify(info, null, 2);
        setSvgOutBytes(new TextEncoder().encode(summary));
        setSvgOutName("svg-report.json");
        setSvgOutMime("application/json");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process that SVG.");
    }
  };

  const slider = (
    label: string,
    val: number,
    min: number,
    max: number,
    step: number,
    setVal: (v: number) => void
  ) => (
    <label className="block space-y-1">
      <div className="flex justify-between text-xs text-[var(--muted)]">
        <span>{label}</span>
        <span className="font-mono font-medium text-[var(--text)]">{val}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </label>
  );

  if (toolId === "font-inspector") {
    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <div>
            <StepLabel step={1} label="YOUR FONT FILE (.TTF / .OTF / .WOFF / .WOFF2)" />
            {file ? (
              <FileCard
                file={file}
                accept={accepts ?? [".ttf", ".otf", ".woff", ".woff2"]}
                onReplace={(next) => void handleInspectFont(next)}
              />
            ) : (
              <DropZone
                multiple={false}
                accept={accepts ?? [".ttf", ".otf", ".woff", ".woff2"]}
                onFilesSelected={(next) => next[0] && void handleInspectFont(next[0])}
              />
            )}
          </div>
          {fontReport && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[var(--text)]">{fontReport.fullName}</h2>
                <span className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                  {fontReport.format}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[var(--muted)]">Family</dt>
                  <dd className="font-medium text-[var(--text)]">{fontReport.familyName}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Style</dt>
                  <dd className="font-medium text-[var(--text)]">{fontReport.subfamily}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Version</dt>
                  <dd className="font-medium text-[var(--text)]">{fontReport.version}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">File size</dt>
                  <dd className="font-medium text-[var(--text)]">
                    {formatBytes(fontReport.byteSize)}
                  </dd>
                </div>
                {fontReport.numGlyphs !== null && (
                  <div>
                    <dt className="text-[var(--muted)]">Glyph count</dt>
                    <dd className="font-medium text-[var(--text)]">{fontReport.numGlyphs}</dd>
                  </div>
                )}
                {fontReport.unitsPerEm !== null && (
                  <div>
                    <dt className="text-[var(--muted)]">Units per em</dt>
                    <dd className="font-medium text-[var(--text)]">{fontReport.unitsPerEm}</dd>
                  </div>
                )}
                {fontReport.weightClass !== null && (
                  <div>
                    <dt className="text-[var(--muted)]">Weight class</dt>
                    <dd className="font-medium text-[var(--text)]">{fontReport.weightClass}</dd>
                  </div>
                )}
                {fontReport.designer && (
                  <div className="col-span-2">
                    <dt className="text-[var(--muted)]">Designer</dt>
                    <dd className="font-medium text-[var(--text)]">{fontReport.designer}</dd>
                  </div>
                )}
                {fontReport.tables.length > 0 && (
                  <div className="col-span-2">
                    <dt className="text-[var(--muted)]">
                      SFNT tables ({fontReport.tables.length})
                    </dt>
                    <dd className="mt-1 font-mono text-[var(--text)]">
                      {fontReport.tables.join(", ")}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
          <p className="text-center text-xs text-[var(--muted)]">
            Your file stays on this computer.
          </p>
        </div>
      </ToolLayout>
    );
  }

  if (toolId === "svg-inspector" || toolId === "svg-optimizer" || toolId === "svg-tools") {
    let inspectData: ReturnType<typeof inspectSvgMarkup> | null = null;
    try {
      inspectData = inspectSvgMarkup(svgInput);
    } catch {
      inspectData = null;
    }
    let previewDataUrl = "";
    try {
      const cleanPreview = optimizeSvgMarkup(svgInput, {
        removeMetadata: false,
        stripScripts: true,
      }).optimized;
      previewDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleanPreview)}`;
    } catch {
      previewDataUrl = "";
    }

    return (
      <ToolLayout toolId={toolId} title={title} description={description} error={error}>
        <div className="space-y-6">
          <div>
            <StepLabel step={1} label="YOUR SVG MARKUP OR FILE" />
            <TextFileInputField
              id={`${uid}-svg`}
              value={svgInput}
              onChange={setSvgInput}
              placeholder="Paste SVG XML or load an .svg file…"
              accept={[".svg"]}
            />
          </div>

          {previewDataUrl && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <img
                src={previewDataUrl}
                alt="Sanitized SVG preview"
                className="max-h-40 max-w-full object-contain"
              />
              {inspectData && (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  viewBox: {inspectData.viewBox ?? "none"} • {formatBytes(inspectData.byteSize)} •{" "}
                  {Object.entries(inspectData.elementCounts)
                    .map(([k, v]) => `${v} ${k}`)
                    .join(", ") || "0 shapes"}
                </p>
              )}
              {inspectData && inspectData.safetyIssues.length > 0 && (
                <p className="mt-1 text-xs font-medium text-[var(--error-text)]">
                  Warning: {inspectData.safetyIssues.map((s) => s.reason).join("; ")}
                </p>
              )}
            </div>
          )}

          {toolId === "svg-tools" && (
            <SegmentedChoice
              ariaLabel="PNG Export Scale"
              value={svgExportScale}
              onChange={setSvgExportScale}
              options={[
                { value: "1", label: "1× Standard" },
                { value: "2", label: "2× Retina" },
                { value: "4", label: "4× Print" },
              ]}
            />
          )}

          <div>
            <PrimaryButton onClick={() => void handleRunSvgAction()}>
              {toolId === "svg-optimizer"
                ? "Optimize SVG"
                : toolId === "svg-tools"
                  ? "Render PNG"
                  : "Generate SVG Report"}
            </PrimaryButton>
            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              Your file stays on this computer.
            </p>
          </div>

          {svgOutBytes && (
            <ResultBar
              headline={
                toolId === "svg-optimizer"
                  ? `Optimized to ${formatBytes(svgOutBytes.byteLength)}`
                  : "Ready to save."
              }
              actionLabel="Save"
              onAction={() => saveOutputFile(svgOutBytes, svgOutName, svgOutMime)}
            />
          )}
        </div>
      </ToolLayout>
    );
  }

  return (
    <ToolLayout toolId={toolId} title={title} description={description} error={error}>
      <div className="space-y-6">
        <StepLabel step={1} label="ADJUST SETTINGS" />

        {toolId === "border-radius" && (
          <div className="space-y-4">
            <div className="flex h-36 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
              <div
                className="h-24 w-40 bg-[var(--accent)] transition-all"
                style={{ borderRadius: buildBorderRadiusCss(tl, tr, br, bl, radiusUnit).value }}
              />
            </div>
            <SegmentedChoice
              ariaLabel="Radius unit"
              value={radiusUnit}
              onChange={(v) => setRadiusUnit(v as "px" | "%")}
              options={[
                { value: "px", label: "Pixels (px)" },
                { value: "%", label: "Percent (%)" },
              ]}
            />
            <div className="grid grid-cols-2 gap-3">
              {slider("Top-left", tl, 0, 80, 1, setTl)}
              {slider("Top-right", tr, 0, 80, 1, setTr)}
              {slider("Bottom-right", br, 0, 80, 1, setBr)}
              {slider("Bottom-left", bl, 0, 80, 1, setBl)}
            </div>
          </div>
        )}

        {(toolId === "css-shadow" || toolId === "shadow" || toolId === "text-shadow-generator") && (
          <div className="space-y-4">
            <div className="flex h-40 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
              {toolId === "text-shadow-generator" ? (
                <div
                  className="text-3xl font-bold text-[var(--text)]"
                  style={{
                    textShadow: buildTextShadowCss({
                      offsetX: shX,
                      offsetY: shY,
                      blur: shBlur,
                      color: shColor,
                      opacity: shOpacity,
                    }).value,
                  }}
                >
                  Calm typography
                </div>
              ) : (
                <div
                  className="h-20 w-44 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                  style={{
                    boxShadow: buildBoxShadowCss([
                      {
                        offsetX: shX,
                        offsetY: shY,
                        blur: shBlur,
                        spread: shSpread,
                        color: shColor,
                        opacity: shOpacity,
                        inset: shInset,
                      },
                    ]).value,
                  }}
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {slider("Offset X", shX, -40, 40, 1, setShX)}
              {slider("Offset Y", shY, -40, 40, 1, setShY)}
              {slider("Blur", shBlur, 0, 80, 1, setShBlur)}
              {toolId !== "text-shadow-generator" &&
                slider("Spread", shSpread, -20, 30, 1, setShSpread)}
              {slider("Opacity", shOpacity, 0.02, 1, 0.02, setShOpacity)}
              <label className="block space-y-1 text-xs text-[var(--muted)]">
                <span>Shadow color</span>
                <input
                  type="color"
                  value={shColor}
                  onChange={(e) => setShColor(e.target.value)}
                  className="h-10 w-full cursor-pointer rounded-xl border border-[var(--border)]"
                />
              </label>
            </div>
            {toolId !== "text-shadow-generator" && (
              <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={shInset}
                  onChange={(e) => setShInset(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Inset shadow</span>
              </label>
            )}
          </div>
        )}

        {toolId === "glassmorphism-generator" && (
          <div className="space-y-4">
            <div
              className="flex h-44 items-center justify-center rounded-2xl p-6"
              style={{
                background: "linear-gradient(135deg, #2F5BEA 0%, #6D28D9 50%, #0EA5E9 100%)",
              }}
            >
              <div
                className="w-60 rounded-2xl p-4 text-sm font-semibold text-white"
                style={{
                  background: buildGlassmorphismCss({
                    blur: glassBlur,
                    opacity: glassAlpha,
                    borderOpacity: glassBorderAlpha,
                    tintColor: secondaryHex,
                  }).background,
                  backdropFilter: buildGlassmorphismCss({
                    blur: glassBlur,
                    opacity: glassAlpha,
                    borderOpacity: glassBorderAlpha,
                    tintColor: secondaryHex,
                  }).backdropFilter,
                  border: buildGlassmorphismCss({
                    blur: glassBlur,
                    opacity: glassAlpha,
                    borderOpacity: glassBorderAlpha,
                    tintColor: secondaryHex,
                  }).border,
                }}
              >
                Frosted Glass Panel
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {slider("Blur (px)", glassBlur, 0, 36, 1, setGlassBlur)}
              {slider("Tint opacity", glassAlpha, 0.05, 0.85, 0.05, setGlassAlpha)}
              {slider("Border alpha", glassBorderAlpha, 0, 1, 0.05, setGlassBorderAlpha)}
            </div>
          </div>
        )}

        {toolId === "neumorphism-generator" && (
          <div className="space-y-4">
            <div
              className="flex h-44 items-center justify-center rounded-2xl border border-[var(--border)]"
              style={{ background: baseHex }}
            >
              <div
                className="h-24 w-40 rounded-[20px]"
                style={{
                  background: baseHex,
                  boxShadow: buildNeumorphismCss({
                    baseColor: baseHex,
                    distance: neuDist,
                    blur: neuDist * 2,
                    intensity: 0.16,
                    concave: neuConcave,
                  }).boxShadow,
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs text-[var(--muted)]">
                <span>Surface color</span>
                <input
                  type="color"
                  value={baseHex}
                  onChange={(e) => setBaseHex(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--border)]"
                />
              </label>
              {slider("Distance", neuDist, 4, 24, 1, setNeuDist)}
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={neuConcave}
                onChange={(e) => setNeuConcave(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Inset (pressed) style</span>
            </label>
          </div>
        )}

        {toolId === "neo-brutalism-generator" && (
          <div className="space-y-4">
            <div className="flex h-40 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
              <div
                className="px-6 py-4 text-sm font-bold text-[#1B1B1A]"
                style={{
                  background: baseHex,
                  border: `${brutWidth}px solid ${secondaryHex}`,
                  borderRadius: `${btnRadius}px`,
                  boxShadow: `${brutOffset}px ${brutOffset}px 0px ${secondaryHex}`,
                }}
              >
                Bold Graphic Card
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {slider("Border px", brutWidth, 1, 8, 1, setBrutWidth)}
              {slider("Offset px", brutOffset, 2, 16, 1, setBrutOffset)}
              {slider("Radius px", btnRadius, 0, 24, 1, setBtnRadius)}
            </div>
          </div>
        )}

        {toolId === "css-button-generator" && (
          <div className="space-y-4">
            <div className="flex h-36 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
              <button
                type="button"
                style={{
                  background: baseHex,
                  color: secondaryHex,
                  padding: `12px ${btnPadX}px`,
                  borderRadius: `${btnRadius}px`,
                  fontWeight: 600,
                }}
              >
                {btnLabel || "Button"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs text-[var(--muted)]">
                <span>Label</span>
                <input
                  type="text"
                  value={btnLabel}
                  onChange={(e) => setBtnLabel(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-[var(--muted)]">
                  <span>Fill</span>
                  <input
                    type="color"
                    value={baseHex}
                    onChange={(e) => setBaseHex(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border)]"
                  />
                </label>
                <label className="text-xs text-[var(--muted)]">
                  <span>Text</span>
                  <input
                    type="color"
                    value={secondaryHex}
                    onChange={(e) => setSecondaryHex(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border)]"
                  />
                </label>
              </div>
              {slider("Horizontal padding", btnPadX, 8, 48, 2, setBtnPadX)}
              {slider("Corner radius", btnRadius, 0, 32, 1, setBtnRadius)}
            </div>
          </div>
        )}

        {toolId === "css-blob-generator" &&
          (() => {
            const blob = generateCssBlob({
              seed: blobSeed,
              points: blobPoints,
              variance: blobVariance,
              color: baseHex,
            });
            const blobSvgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(blob.svgMarkup)}`;
            return (
              <div className="space-y-4">
                <div className="flex h-48 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
                  <img src={blobSvgUrl} alt="Generated organic SVG blob" className="h-40 w-40" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {slider("Seed", blobSeed, 1, 200, 1, setBlobSeed)}
                  {slider("Points", blobPoints, 5, 12, 1, setBlobPoints)}
                  {slider("Irregularity", blobVariance, 5, 45, 5, setBlobVariance)}
                </div>
                <PrimaryButton
                  onClick={() => void saveOutputFile(blob.svgMarkup, "blob.svg", "image/svg+xml")}
                >
                  Save blob as SVG
                </PrimaryButton>
              </div>
            );
          })()}

        {toolId === "css-noise-generator" &&
          (() => {
            const noise = generateCssNoise({
              baseFrequency: noiseFreq,
              octaves: noiseOctaves,
              opacity: noiseOpacity,
            });
            return (
              <div className="space-y-4">
                <div
                  className="flex h-36 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(noise.svgMarkup)}")`,
                  }}
                >
                  <span className="rounded-lg bg-[var(--surface)]/80 px-3 py-1 text-xs font-medium text-[var(--text)]">
                    Subtle Texture Preview
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {slider("Grain frequency", noiseFreq, 0.2, 2.0, 0.1, setNoiseFreq)}
                  {slider("Octaves", noiseOctaves, 1, 5, 1, setNoiseOctaves)}
                  {slider("Opacity", noiseOpacity, 0.04, 0.6, 0.02, setNoiseOpacity)}
                </div>
              </div>
            );
          })()}

        {toolId === "contrast-checker" &&
          (() => {
            let check: ReturnType<typeof checkWcagContrast> | null = null;
            try {
              check = checkWcagContrast(baseHex, secondaryHex);
            } catch {
              check = null;
            }
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs text-[var(--muted)]">
                    <span>Text color ({baseHex})</span>
                    <input
                      type="color"
                      value={baseHex}
                      onChange={(e) => setBaseHex(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[var(--border)]"
                    />
                  </label>
                  <label className="block space-y-1 text-xs text-[var(--muted)]">
                    <span>Background color ({secondaryHex})</span>
                    <input
                      type="color"
                      value={secondaryHex}
                      onChange={(e) => setSecondaryHex(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[var(--border)]"
                    />
                  </label>
                </div>
                {check && (
                  <>
                    <div
                      className="rounded-2xl border border-[var(--border)] p-5"
                      style={{ background: check.bgHex, color: check.fgHex }}
                    >
                      <div className="text-xl font-bold">Contrast Ratio: {check.ratio}:1</div>
                      <p className="mt-1 text-sm">
                        Sample readable sentence on your chosen surface.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]">
                        WCAG AA Normal (4.5:1): {check.aaNormal ? "Pass" : "Fail"}
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]">
                        WCAG AAA Normal (7.0:1): {check.aaaNormal ? "Pass" : "Fail"}
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]">
                        WCAG AA Large (3.0:1): {check.aaLarge ? "Pass" : "Fail"}
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]">
                        WCAG AAA Large (4.5:1): {check.aaaLarge ? "Pass" : "Fail"}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })()}

        {toolId === "palette-generator" &&
          (() => {
            const pal = generateColorPalette(baseHex, harmony);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs text-[var(--muted)]">
                    <span>Base color ({baseHex})</span>
                    <input
                      type="color"
                      value={baseHex}
                      onChange={(e) => setBaseHex(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[var(--border)]"
                    />
                  </label>
                  <SegmentedChoice
                    ariaLabel="Palette harmony"
                    value={harmony}
                    onChange={(v) => setHarmony(v as PaletteHarmony)}
                    options={[
                      { value: "tailwind-scale", label: "Scale" },
                      { value: "analogous", label: "Analogous" },
                      { value: "triadic", label: "Triadic" },
                    ]}
                  />
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {pal.swatches.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => void handleCopy(sw.hex)}
                      className="flex flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-xs hover:border-[var(--accent)]"
                    >
                      <span
                        className="h-10 w-full rounded-lg border border-black/10"
                        style={{ background: sw.hex }}
                      />
                      <span className="mt-1.5 font-mono text-[11px] font-medium text-[var(--text)]">
                        {sw.hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

        {toolId === "type-scale" &&
          (() => {
            const rows = calculateTypeScale({ basePx: typeBase, ratio: typeRatio });
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {slider("Base size (px)", typeBase, 12, 24, 1, setTypeBase)}
                  {slider("Scale ratio", typeRatio, 1.125, 1.618, 0.025, setTypeRatio)}
                </div>
                <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                  {rows.map((r) => (
                    <div
                      key={r.token}
                      className="flex items-baseline justify-between gap-4 px-4 py-2.5"
                    >
                      <span className="font-mono text-xs text-[var(--muted)]">
                        {r.token} ({r.px}px / {r.rem}rem)
                      </span>
                      <span
                        className="truncate font-semibold text-[var(--text)]"
                        style={{ fontSize: `${Math.min(34, r.px)}px` }}
                      >
                        {r.sample}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

        {toolId === "spacing-calculator" &&
          (() => {
            const rows = calculateSpacingScale(spaceBase);
            return (
              <div className="space-y-4">
                {slider("Base spacing unit (px)", spaceBase, 2, 16, 2, setSpaceBase)}
                <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  {rows.map((r) => (
                    <div key={r.token} className="flex items-center gap-3 text-xs">
                      <span className="w-24 font-mono text-[var(--muted)]">{r.token}</span>
                      <span className="w-24 font-mono text-[var(--text)]">
                        {r.px}px / {r.rem}rem
                      </span>
                      <div
                        className="h-3 rounded bg-[var(--accent)]"
                        style={{ width: `${Math.min(220, r.px)}px` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

        {toolId === "responsive-font-calculator" && (
          <div className="grid grid-cols-2 gap-3">
            {slider("Min font (px)", minFontPx, 12, 32, 1, setMinFontPx)}
            {slider("Max font (px)", maxFontPx, 18, 72, 1, setMaxFontPx)}
            {slider("Min viewport (px)", minVw, 320, 600, 10, setMinVw)}
            {slider("Max viewport (px)", maxVw, 768, 1600, 20, setMaxVw)}
          </div>
        )}

        {toolId === "dpi-calculator" &&
          (() => {
            let metrics: ReturnType<typeof calculateDisplayDpi> | null = null;
            try {
              metrics = calculateDisplayDpi({
                widthPx: dpiW,
                heightPx: dpiH,
                diagonalIn: dpiDiag,
                printDpi: targetDpi,
              });
            } catch {
              metrics = null;
            }
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="block text-xs text-[var(--muted)]">
                    <span>Width (px)</span>
                    <input
                      type="number"
                      value={dpiW}
                      onChange={(e) => setDpiW(Number(e.target.value))}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    />
                  </label>
                  <label className="block text-xs text-[var(--muted)]">
                    <span>Height (px)</span>
                    <input
                      type="number"
                      value={dpiH}
                      onChange={(e) => setDpiH(Number(e.target.value))}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    />
                  </label>
                  <label className="block text-xs text-[var(--muted)]">
                    <span>Diagonal (in)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={dpiDiag}
                      onChange={(e) => setDpiDiag(Number(e.target.value))}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    />
                  </label>
                  <label className="block text-xs text-[var(--muted)]">
                    <span>Print DPI</span>
                    <input
                      type="number"
                      value={targetDpi}
                      onChange={(e) => setTargetDpi(Number(e.target.value))}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    />
                  </label>
                </div>
                {metrics && (
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm sm:grid-cols-3">
                    <div>
                      <div className="text-xs text-[var(--muted)]">Display density</div>
                      <div className="font-bold text-[var(--text)]">{metrics.ppi} PPI</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--muted)]">Aspect ratio</div>
                      <div className="font-bold text-[var(--text)]">
                        {metrics.aspectRatio} ({metrics.megapixels} MP)
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--muted)]">Print @ {targetDpi} DPI</div>
                      <div className="font-bold text-[var(--text)]">
                        {metrics.printWidthIn}″ × {metrics.printHeightIn}″ ({metrics.printWidthCm} ×{" "}
                        {metrics.printHeightCm} cm)
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

        {toolId === "font-pairing" &&
          (() => {
            const pair = CURATED_FONT_PAIRINGS[pairingIdx] ?? CURATED_FONT_PAIRINGS[0];
            return (
              <div className="space-y-4">
                <SegmentedChoice
                  ariaLabel="Font pairing preset"
                  value={String(pairingIdx)}
                  onChange={(v) => setPairingIdx(Number(v))}
                  options={CURATED_FONT_PAIRINGS.map((p, idx) => ({
                    value: String(idx),
                    label: p.name,
                  }))}
                />
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2">
                  <div className="text-xs text-[var(--muted)]">{pair.vibe}</div>
                  <h3
                    className="text-2xl text-[var(--text)]"
                    style={{ fontFamily: pair.headingFont, fontWeight: pair.headingWeight }}
                  >
                    {pair.sampleTitle}
                  </h3>
                  <p
                    className="text-base text-[var(--muted)]"
                    style={{ fontFamily: pair.bodyFont }}
                  >
                    {pair.sampleBody}
                  </p>
                </div>
              </div>
            );
          })()}

        {codeSnippet && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <StepLabel step={2} label="READY CSS OUTPUT" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(codeSnippet)}
                  className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {copied ? "Copied!" : "Copy CSS"}
                </button>
                <button
                  type="button"
                  onClick={() => void saveOutputFile(codeSnippet, `${toolId}.css`, "text/css")}
                  className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Save .css
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
              {codeSnippet}
            </pre>
          </div>
        )}

        <p className="text-center text-xs text-[var(--muted)]">
          Your files and settings stay on this computer.
        </p>
      </div>
    </ToolLayout>
  );
}
