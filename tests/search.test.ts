import { describe, expect, it } from "vitest";
import { getAllTools, searchToolsWithMatches } from "../src/core/registry";
import { findMatchRanges, normalizeSearchText } from "../src/core/search/searchEngine";
import { SEARCH_SYNONYMS } from "../src/core/search/synonyms";

interface SearchCase {
  query: string;
  expectedTop3: string[];
}

const SEARCH_CASES: SearchCase[] = [
  // Exact & near-exact matches
  { query: "Compress image", expectedTop3: ["image-compress", "image-compress-to-size"] },
  { query: "Merge PDF", expectedTop3: ["pdf-merge"] },
  { query: "Split PDF", expectedTop3: ["pdf-split"] },
  { query: "JSON Formatter", expectedTop3: ["json-formatter"] },
  { query: "Word Counter", expectedTop3: ["word-count"] },
  { query: "QR Code Generator", expectedTop3: ["qr"] },
  { query: "Base64", expectedTop3: ["base64", "image-to-base64"] },
  { query: "Regex Tester", expectedTop3: ["regex-tester"] },
  { query: "JWT Decoder", expectedTop3: ["jwt-decoder"] },
  { query: "Color Picker", expectedTop3: ["color"] },
  { query: "Password Generator", expectedTop3: ["password"] },
  { query: "SHA256", expectedTop3: ["sha256"] },
  { query: "ZIP", expectedTop3: ["zip-create", "zip-extract"] },
  { query: "EMI Calculator", expectedTop3: ["emi-calculator"] },
  { query: "Invoice Generator", expectedTop3: ["invoice-generator"] },
  { query: "Resume Builder", expectedTop3: ["resume"] },

  // Word-order inversions
  { query: "pdf merge", expectedTop3: ["pdf-merge"] },
  { query: "pdf split", expectedTop3: ["pdf-split"] },
  { query: "image resize", expectedTop3: ["image-resize", "image-resize-exact"] },
  { query: "image crop", expectedTop3: ["image-crop"] },
  { query: "image rotate", expectedTop3: ["image-rotate"] },
  { query: "video trim", expectedTop3: ["video-trim"] },
  { query: "audio extract", expectedTop3: ["extract-audio"] },
  { query: "json yaml", expectedTop3: ["yaml-json"] },
  { query: "csv to json", expectedTop3: ["csv-json"] },
  { query: "json to csv", expectedTop3: ["json-csv"] },

  // Prefixes & partial words
  { query: "pdf mer", expectedTop3: ["pdf-merge"] },
  { query: "compres", expectedTop3: ["image-compress", "pdf-compress", "video-compress"] },
  { query: "favic", expectedTop3: ["favicon-generator"] },
  { query: "markd", expectedTop3: ["markdown-preview"] },
  { query: "timest", expectedTop3: ["timestamp"] },
  { query: "passp", expectedTop3: ["passport-photo-maker"] },
  { query: "signat", expectedTop3: ["signature-resizer"] },
  { query: "heic", expectedTop3: ["heic-to-jpg"] },
  { query: "exi", expectedTop3: ["exif-remover"] },
  { query: "grad", expectedTop3: ["gradient"] },

  // Typos (transpositions, dropped chars, extra chars)
  { query: "compres imge", expectedTop3: ["image-compress", "image-compress-to-size"] },
  { query: "resze photo", expectedTop3: ["image-resize", "image-resize-exact"] },
  { query: "mrege pdf", expectedTop3: ["pdf-merge"] },
  { query: "pasword", expectedTop3: ["password"] },
  { query: "invoce", expectedTop3: ["invoice-generator"] },
  { query: "percntage", expectedTop3: ["percentage-calculator"] },
  { query: "regx", expectedTop3: ["regex-tester"] },
  { query: "uui", expectedTop3: ["uuid-generator"] },
  { query: "webp to jgp", expectedTop3: ["webp-to-jpg"] },
  { query: "png to jgp", expectedTop3: ["png-to-jpg"] },
  { query: "jgp to png", expectedTop3: ["jpg-to-png"] },
  { query: "screnshot text", expectedTop3: ["ocr-image-to-text"] },

  // Plurals, singulars, and diacritics
  { query: "pdfs", expectedTop3: ["pdf-merge", "pdf-split", "pdf-compress", "images-to-pdf"] },
  { query: "photos", expectedTop3: ["image-compress", "image-resize", "images-to-pdf"] },
  { query: "passwords", expectedTop3: ["password"] },
  { query: "résumé", expectedTop3: ["resume"] },
  { query: "percentages", expectedTop3: ["percentage-calculator"] },
  { query: "colors", expectedTop3: ["color"] },
  { query: "favicons", expectedTop3: ["favicon-generator"] },
  { query: "hashes", expectedTop3: ["sha256"] },

  // Everyday non-technical synonyms & intents
  { query: "shrink photo", expectedTop3: ["image-compress", "image-compress-to-size"] },
  { query: "make photo smaller", expectedTop3: ["image-compress", "image-compress-to-size"] },
  { query: "reduce pdf size", expectedTop3: ["pdf-compress", "pdf-compress-to-size"] },
  { query: "join pdf files", expectedTop3: ["pdf-merge"] },
  { query: "combine pdf", expectedTop3: ["pdf-merge"] },
  { query: "put pdfs together", expectedTop3: ["pdf-merge"] },
  { query: "cut video clip", expectedTop3: ["video-trim"] },
  { query: "turn sideways photo", expectedTop3: ["image-rotate"] },
  { query: "flip picture", expectedTop3: ["image-flip", "image-rotate"] },
  { query: "picture to text", expectedTop3: ["ocr-image-to-text"] },
  { query: "extract text from image", expectedTop3: ["ocr-image-to-text"] },
  { query: "ocr", expectedTop3: ["ocr-image-to-text"] },
  { query: "remove gps location from photo", expectedTop3: ["exif-remover"] },
  { query: "strip photo metadata", expectedTop3: ["exif-remover"] },
  { query: "get audio from video", expectedTop3: ["extract-audio"] },
  { query: "mp4 to mp3", expectedTop3: ["extract-audio", "video-converter"] },
  { query: "unzip archive", expectedTop3: ["zip-extract"] },
  { query: "zip folder", expectedTop3: ["zip-create"] },
  { query: "compare two texts", expectedTop3: ["diff-checker"] },
  { query: "uppercase lowercase", expectedTop3: ["case-converter"] },
  { query: "remove duplicates", expectedTop3: ["unique-lines"] },
  { query: "alphabetize lines", expectedTop3: ["sort-lines"] },
  { query: "loan calculator", expectedTop3: ["emi-calculator"] },
  { query: "km to miles", expectedTop3: ["units"] },

  // Official forms & government application needs (Section 8)
  { query: "under 100kb", expectedTop3: ["image-compress-to-size", "pdf-compress-to-size"] },
  { query: "under 50kb", expectedTop3: ["image-compress-to-size", "signature-resizer"] },
  { query: "passport photo", expectedTop3: ["passport-photo-maker", "photo-sheet-print"] },
  { query: "visa photo", expectedTop3: ["passport-photo-maker"] },
  { query: "signature size", expectedTop3: ["signature-resizer"] },
  { query: "change dpi to 300", expectedTop3: ["set-dpi", "image-resize-exact"] },
  { query: "resize in mm", expectedTop3: ["image-resize-exact"] },
  { query: "iphone photo to jpg", expectedTop3: ["heic-to-jpg"] },
  { query: "4x6 passport sheet", expectedTop3: ["photo-sheet-print"] },
  { query: "clean document scan", expectedTop3: ["document-scan-cleanup"] },
  { query: "convert photos to a4 pdf", expectedTop3: ["images-to-pdf"] },

  // Alias keywords redirect cleanly onto primary tool
  { query: "qr generator", expectedTop3: ["qr"] },
  { query: "timestamp converter", expectedTop3: ["timestamp"] },

  // Wave B image & PDF tools
  { query: "remove background", expectedTop3: ["remove-background"] },
  { query: "svg to png", expectedTop3: ["svg-to-png"] },
  { query: "make animated gif", expectedTop3: ["gif-maker"] },
  { query: "word to pdf", expectedTop3: ["docx-to-pdf"] },
  { query: "powerpoint slides to pdf", expectedTop3: ["pptx-to-pdf"] },
  { query: "password protect pdf", expectedTop3: ["pdf-protect"] },
  { query: "unlock encrypted pdf", expectedTop3: ["pdf-unlock"] },
  { query: "redact sensitive text pdf", expectedTop3: ["pdf-redact"] },
  { query: "censor screenshot email", expectedTop3: ["image-redact"] },
  { query: "compare two images slider", expectedTop3: ["image-compare"] },
  { query: "bates numbering", expectedTop3: ["pdf-bates"] },
  { query: "sign pdf contract", expectedTop3: ["pdf-sign"] },

  // Wave C media tools
  { query: "mute mp4 video", expectedTop3: ["mute-video"] },
  { query: "mp4 to animated gif", expectedTop3: ["video-to-gif"] },
  { query: "record voice memo", expectedTop3: ["voice-recorder"] },
  { query: "record webcam video", expectedTop3: ["webcam-recorder"] },
  { query: "merge two mp3 files", expectedTop3: ["audio-joiner"] },
  { query: "normalize podcast loudness", expectedTop3: ["normalize-audio"] },
  { query: "remove silence from audio", expectedTop3: ["remove-silence"] },
  { query: "audio waveform image", expectedTop3: ["audio-waveform"] },
  { query: "speed up video", expectedTop3: ["video-speed"] },
  { query: "video screenshot frame", expectedTop3: ["video-frame"] },

  // Wave D data, developer, text tools
  { query: "analyze csv columns", expectedTop3: ["csv-analyzer"] },
  { query: "json to typescript", expectedTop3: ["json-to-typescript"] },
  { query: "compare two json objects", expectedTop3: ["json-diff"] },
  { query: "encrypt text with password", expectedTop3: ["encrypt-text"] },
  { query: "decrypt bsf1 message", expectedTop3: ["decrypt-text"] },
  { query: "2fa totp code", expectedTop3: ["totp-generator"] },
  { query: "chmod 755 permissions", expectedTop3: ["chmod-calculator"] },
  { query: "subnet cidr calculator", expectedTop3: ["subnet-calculator"] },
  { query: "clean tracking url utm", expectedTop3: ["url-cleaner", "utm-cleaner"] },
  { query: "curl to fetch converter", expectedTop3: ["curl-converter"] },
  { query: "format sql query", expectedTop3: ["sql-formatter"] },
  { query: "html to markdown", expectedTop3: ["html-to-markdown"] },
  { query: "extract emails from logs", expectedTop3: ["extract-emails"] },
  { query: "standard deviation calculator", expectedTop3: ["standard-deviation"] },
  { query: "check text contrast wcag", expectedTop3: ["contrast-checker"] },
  { query: "frosted glass css", expectedTop3: ["glassmorphism-generator"] },
  { query: "lock file with password", expectedTop3: ["encrypt-file"] },
  { query: "rename many files at once", expectedTop3: ["batch-rename"] },
  { query: "find duplicate files in folder", expectedTop3: ["duplicate-files"] },
  { query: "share wifi qr code", expectedTop3: ["wifi-qr"] },
  { query: "read qr code from png", expectedTop3: ["qr-scanner"] },
  { query: "dice roller or coin flip", expectedTop3: ["dice-roller"] },
  { query: "compound interest calculator", expectedTop3: ["compound-interest"] },
  { query: "split twitter thread", expectedTop3: ["thread-splitter"] },
  { query: "write cover letter pdf", expectedTop3: ["cover-letter"] },
  { query: "ats resume keyword match", expectedTop3: ["keyword-match"] },
  { query: "verify sha256 checksum download", expectedTop3: ["checksum-verifier"] },
  { query: "fill pdf form boxes", expectedTop3: ["pdf-form-filler"] },
  { query: "clean pasted clipboard text", expectedTop3: ["clipboard-cleaner"] },
  { query: "split group trip budget expenses", expectedTop3: ["expense-splitter"] },
  { query: "scan code for api key leak", expectedTop3: ["secret-scanner"] },
  { query: "study flashcards deck", expectedTop3: ["flashcard-maker"] },
];

describe("search engine & synonym map", () => {
  it("provides at least 150 synonym/intent entries", () => {
    expect(SEARCH_SYNONYMS.length).toBeGreaterThanOrEqual(150);
  });

  it("achieves at least 95% top-3 accuracy across 90+ queries", () => {
    let passed = 0;
    const missed: Array<{ query: string; expected: string[]; got: string[] }> = [];

    for (const tc of SEARCH_CASES) {
      const top3 = searchToolsWithMatches(tc.query, { limit: 3 }).map((m) => m.tool.id);
      const hit = tc.expectedTop3.some((id) => top3.includes(id));
      if (hit) {
        passed++;
      } else {
        missed.push({ query: tc.query, expected: tc.expectedTop3, got: top3 });
      }
    }

    const accuracy = passed / SEARCH_CASES.length;
    expect(
      accuracy,
      `Search accuracy ${(accuracy * 100).toFixed(1)}% below 95%. Missed: ${JSON.stringify(missed)}`
    ).toBeGreaterThanOrEqual(0.95);
  }, 60_000);

  it("prioritizes pinned and recent tools on empty queries and computes match highlight ranges", () => {
    const readyCount = getAllTools().length;
    expect(readyCount).toBeGreaterThanOrEqual(60);

    const emptyWithPins = searchToolsWithMatches("", {
      pinnedIds: ["pdf-merge", "qr"],
      recentIds: ["base64"],
      limit: 5,
    });
    expect(emptyWithPins[0].tool.id).toBe("pdf-merge");
    expect(emptyWithPins[1].tool.id).toBe("qr");

    expect(normalizeSearchText("RésÜmé")).toBe("resume");
    expect(findMatchRanges("Compress image", "comp")).toEqual([{ start: 0, end: 4 }]);
    expect(searchToolsWithMatches("zzzzqwxnonexistenttool999")).toEqual([]);
  });
});
