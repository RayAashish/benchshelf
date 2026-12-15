export interface SynonymEntry {
  phrase: string;
  terms: string[];
  preferredIds?: string[];
}

/**
 * Hand-written everyday synonym and user-intent map (>= 160 entries).
 * Helps non-technical users find the right tool even without knowing jargon or exact tool names.
 */
export const SEARCH_SYNONYMS: SynonymEntry[] = [
  // Compression & file-size limits
  {
    phrase: "shrink",
    terms: ["compress", "smaller", "reduce"],
    preferredIds: ["image-compress", "pdf-compress", "video-compress"],
  },
  { phrase: "reduce", terms: ["compress", "smaller", "shrink"] },
  {
    phrase: "make smaller",
    terms: ["compress", "shrink", "reduce", "under"],
    preferredIds: ["image-compress", "image-compress-to-size", "pdf-compress"],
  },
  {
    phrase: "lower size",
    terms: ["compress", "reduce", "smaller"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "smaller file",
    terms: ["compress", "reduce", "size"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "file size",
    terms: ["compress", "size", "kb", "mb"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  { phrase: "squeeze", terms: ["compress", "shrink"] },
  { phrase: "optimize", terms: ["compress", "smaller", "optimizer"] },
  { phrase: "lightweight", terms: ["compress", "smaller"] },
  {
    phrase: "email size",
    terms: ["compress", "smaller", "pdf", "image"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "too big",
    terms: ["compress", "resize", "shrink"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "too large",
    terms: ["compress", "resize", "shrink"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "under 100kb",
    terms: ["compress", "target", "size", "kb"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size", "signature-resizer"],
  },
  {
    phrase: "under 50kb",
    terms: ["compress", "target", "size", "kb"],
    preferredIds: ["image-compress-to-size", "signature-resizer", "pdf-compress-to-size"],
  },
  {
    phrase: "under 20kb",
    terms: ["compress", "target", "size", "kb", "signature"],
    preferredIds: ["image-compress-to-size", "signature-resizer"],
  },
  {
    phrase: "under 200kb",
    terms: ["compress", "target", "size", "kb"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "under 1mb",
    terms: ["compress", "target", "size", "mb"],
    preferredIds: ["pdf-compress-to-size", "image-compress-to-size", "video-compress"],
  },
  {
    phrase: "under 2mb",
    terms: ["compress", "target", "size", "mb"],
    preferredIds: ["pdf-compress-to-size", "image-compress-to-size"],
  },
  {
    phrase: "kb limit",
    terms: ["compress", "target", "size"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "mb limit",
    terms: ["compress", "target", "size"],
    preferredIds: ["pdf-compress-to-size", "image-compress-to-size"],
  },
  {
    phrase: "target size",
    terms: ["compress", "size", "kb"],
    preferredIds: ["image-compress-to-size", "pdf-compress-to-size"],
  },
  {
    phrase: "exact size",
    terms: ["resize", "dimensions", "exact", "px", "mm"],
    preferredIds: ["image-resize-exact", "passport-photo-maker"],
  },
  {
    phrase: "exact dimensions",
    terms: ["resize", "exact", "width", "height"],
    preferredIds: ["image-resize-exact"],
  },
  {
    phrase: "pixels",
    terms: ["resize", "dimensions", "px", "exact"],
    preferredIds: ["image-resize-exact", "image-resize"],
  },
  {
    phrase: "millimeters",
    terms: ["resize", "mm", "dpi", "exact"],
    preferredIds: ["image-resize-exact", "passport-photo-maker"],
  },
  {
    phrase: "centimeters",
    terms: ["resize", "cm", "dpi", "exact"],
    preferredIds: ["image-resize-exact", "signature-resizer"],
  },
  {
    phrase: "inches",
    terms: ["resize", "in", "dpi", "exact", "print"],
    preferredIds: ["image-resize-exact", "passport-photo-maker"],
  },

  // Forms, passport, signature, scan, OCR, HEIC
  {
    phrase: "passport photo",
    terms: ["passport", "id", "photo", "2x2", "35x45"],
    preferredIds: ["passport-photo-maker", "photo-sheet-print"],
  },
  {
    phrase: "visa photo",
    terms: ["passport", "visa", "photo", "id"],
    preferredIds: ["passport-photo-maker"],
  },
  {
    phrase: "id photo",
    terms: ["passport", "id", "photo"],
    preferredIds: ["passport-photo-maker"],
  },
  {
    phrase: "2x2",
    terms: ["passport", "photo", "2x2", "us"],
    preferredIds: ["passport-photo-maker"],
  },
  {
    phrase: "35x45",
    terms: ["passport", "photo", "35x45", "uk", "schengen"],
    preferredIds: ["passport-photo-maker"],
  },
  {
    phrase: "headshot",
    terms: ["passport", "crop", "photo"],
    preferredIds: ["passport-photo-maker", "image-crop"],
  },
  {
    phrase: "signature size",
    terms: ["signature", "resizer", "crop", "white"],
    preferredIds: ["signature-resizer"],
  },
  {
    phrase: "sign photo",
    terms: ["signature", "resizer", "clean"],
    preferredIds: ["signature-resizer"],
  },
  {
    phrase: "clean signature",
    terms: ["signature", "resizer", "white"],
    preferredIds: ["signature-resizer"],
  },
  {
    phrase: "exam form",
    terms: ["signature", "passport", "compress", "exact"],
    preferredIds: ["image-resize-exact", "image-compress-to-size", "signature-resizer"],
  },
  {
    phrase: "government form",
    terms: ["passport", "signature", "compress", "exact", "pdf"],
    preferredIds: ["image-compress-to-size", "image-resize-exact", "pdf-compress-to-size"],
  },
  {
    phrase: "application portal",
    terms: ["compress", "resize", "exact", "pdf"],
    preferredIds: ["image-compress-to-size", "image-resize-exact", "pdf-compress-to-size"],
  },
  {
    phrase: "photo sheet",
    terms: ["sheet", "print", "4x6", "a4", "passport"],
    preferredIds: ["photo-sheet-print"],
  },
  {
    phrase: "4x6 print",
    terms: ["sheet", "print", "4x6", "passport"],
    preferredIds: ["photo-sheet-print"],
  },
  {
    phrase: "multiple passport",
    terms: ["sheet", "print", "a4", "4x6"],
    preferredIds: ["photo-sheet-print"],
  },
  {
    phrase: "dpi",
    terms: ["dpi", "ppi", "resolution", "print", "300"],
    preferredIds: ["set-dpi", "image-resize-exact"],
  },
  {
    phrase: "ppi",
    terms: ["dpi", "ppi", "resolution", "print"],
    preferredIds: ["set-dpi", "image-resize-exact"],
  },
  {
    phrase: "300 dpi",
    terms: ["dpi", "300", "print", "resize"],
    preferredIds: ["set-dpi", "image-resize-exact"],
  },
  {
    phrase: "change resolution",
    terms: ["dpi", "resize", "resolution"],
    preferredIds: ["set-dpi", "image-resize-exact"],
  },
  {
    phrase: "iphone photo",
    terms: ["heic", "heif", "jpg", "apple"],
    preferredIds: ["heic-to-jpg"],
  },
  { phrase: "heic", terms: ["heic", "heif", "jpg", "convert"], preferredIds: ["heic-to-jpg"] },
  { phrase: "heif", terms: ["heic", "heif", "jpg"], preferredIds: ["heic-to-jpg"] },
  {
    phrase: "read text",
    terms: ["ocr", "text", "image", "extract"],
    preferredIds: ["ocr-image-to-text"],
  },
  {
    phrase: "extract text from image",
    terms: ["ocr", "text", "image"],
    preferredIds: ["ocr-image-to-text"],
  },
  { phrase: "image to text", terms: ["ocr", "text", "scan"], preferredIds: ["ocr-image-to-text"] },
  {
    phrase: "picture to text",
    terms: ["ocr", "text", "image"],
    preferredIds: ["ocr-image-to-text"],
  },
  {
    phrase: "ocr",
    terms: ["ocr", "text", "image", "recognize"],
    preferredIds: ["ocr-image-to-text"],
  },
  {
    phrase: "scan cleanup",
    terms: ["scan", "document", "cleanup", "brighten"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "clean scan",
    terms: ["scan", "document", "cleanup", "black", "white"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "whiteboard photo",
    terms: ["scan", "document", "cleanup", "contrast"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "receipt photo",
    terms: ["scan", "document", "cleanup", "pdf"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "phone scan",
    terms: ["scan", "document", "cleanup"],
    preferredIds: ["document-scan-cleanup"],
  },

  // Combining, joining, splitting, trimming
  { phrase: "join", terms: ["merge", "combine"], preferredIds: ["pdf-merge"] },
  {
    phrase: "combine",
    terms: ["merge", "join", "pack"],
    preferredIds: ["pdf-merge", "zip-create"],
  },
  {
    phrase: "put together",
    terms: ["merge", "combine", "zip"],
    preferredIds: ["pdf-merge", "images-to-pdf", "zip-create"],
  },
  { phrase: "stitch", terms: ["merge", "combine"] },
  { phrase: "append", terms: ["merge", "combine"], preferredIds: ["pdf-merge"] },
  { phrase: "glue", terms: ["merge"], preferredIds: ["pdf-merge"] },
  {
    phrase: "cut",
    terms: ["trim", "crop", "split"],
    preferredIds: ["video-trim", "image-crop", "pdf-split"],
  },
  { phrase: "trim", terms: ["trim", "cut", "clip", "shorten"], preferredIds: ["video-trim"] },
  { phrase: "clip", terms: ["trim", "cut", "video"], preferredIds: ["video-trim"] },
  {
    phrase: "slice",
    terms: ["split", "trim", "crop"],
    preferredIds: ["pdf-split", "video-trim", "image-crop"],
  },
  { phrase: "shorten", terms: ["trim", "cut", "compress"], preferredIds: ["video-trim"] },
  { phrase: "split pages", terms: ["split", "extract", "pdf"], preferredIds: ["pdf-split"] },
  { phrase: "separate pdf", terms: ["split", "extract", "pdf"], preferredIds: ["pdf-split"] },
  {
    phrase: "break apart",
    terms: ["split", "extract"],
    preferredIds: ["pdf-split", "zip-extract"],
  },

  // Photos & images general
  { phrase: "photo", terms: ["image", "picture", "jpg", "png"] },
  { phrase: "picture", terms: ["image", "photo", "jpg", "png"] },
  { phrase: "pic", terms: ["image", "photo"] },
  { phrase: "snapshot", terms: ["image", "photo"] },
  { phrase: "screenshot", terms: ["image", "png", "crop", "compress"] },
  { phrase: "jpeg", terms: ["jpg", "image"] },
  {
    phrase: "convert to pdf",
    terms: ["images", "pdf", "create"],
    preferredIds: ["images-to-pdf", "document-scan-cleanup"],
  },
  { phrase: "photos to pdf", terms: ["images", "pdf"], preferredIds: ["images-to-pdf"] },
  { phrase: "jpg to pdf", terms: ["images", "pdf"], preferredIds: ["images-to-pdf"] },
  { phrase: "png to pdf", terms: ["images", "pdf"], preferredIds: ["images-to-pdf"] },
  { phrase: "pdf to jpg", terms: ["pdf", "images", "render"], preferredIds: ["pdf-to-images"] },
  { phrase: "pdf to png", terms: ["pdf", "images", "render"], preferredIds: ["pdf-to-images"] },
  { phrase: "flip image", terms: ["rotate", "flip", "mirror"], preferredIds: ["image-rotate"] },
  { phrase: "mirror photo", terms: ["rotate", "flip"], preferredIds: ["image-rotate"] },
  {
    phrase: "turn sideways",
    terms: ["rotate", "90", "image", "pdf"],
    preferredIds: ["image-rotate", "pdf-rotate"],
  },
  {
    phrase: "upside down",
    terms: ["rotate", "180", "pdf", "image"],
    preferredIds: ["image-rotate", "pdf-rotate"],
  },
  {
    phrase: "website icon",
    terms: ["favicon", "ico", "icon"],
    preferredIds: ["favicon-generator"],
  },
  { phrase: "app icon", terms: ["favicon", "ico", "resize"], preferredIds: ["favicon-generator"] },
  { phrase: "data url", terms: ["base64", "image"], preferredIds: ["image-to-base64", "base64"] },

  // PDF specific
  { phrase: "pdf words", terms: ["pdf", "text", "extract"], preferredIds: ["pdf-to-text"] },
  { phrase: "copy text from pdf", terms: ["pdf", "text"], preferredIds: ["pdf-to-text"] },
  { phrase: "pdf pages to images", terms: ["pdf", "images"], preferredIds: ["pdf-to-images"] },
  { phrase: "rotate pdf", terms: ["pdf", "rotate", "pages"], preferredIds: ["pdf-rotate"] },

  // Media (video & audio)
  { phrase: "movie", terms: ["video", "mp4"] },
  { phrase: "film", terms: ["video", "mp4"] },
  { phrase: "sound", terms: ["audio", "mp3", "extract"], preferredIds: ["extract-audio"] },
  { phrase: "music", terms: ["audio", "mp3", "extract"], preferredIds: ["extract-audio"] },
  {
    phrase: "mp4 to mp3",
    terms: ["extract", "audio", "mp3", "video"],
    preferredIds: ["extract-audio"],
  },
  { phrase: "video to audio", terms: ["extract", "audio", "mp3"], preferredIds: ["extract-audio"] },
  { phrase: "rip audio", terms: ["extract", "audio"], preferredIds: ["extract-audio"] },
  { phrase: "soundtrack", terms: ["extract", "audio"], preferredIds: ["extract-audio"] },
  { phrase: "mov to mp4", terms: ["video", "converter", "mp4"], preferredIds: ["video-converter"] },
  { phrase: "mkv to mp4", terms: ["video", "converter", "mp4"], preferredIds: ["video-converter"] },
  {
    phrase: "webm to mp4",
    terms: ["video", "converter", "mp4"],
    preferredIds: ["video-converter"],
  },
  { phrase: "smaller video", terms: ["video", "compress"], preferredIds: ["video-compress"] },

  // Data formats
  {
    phrase: "spreadsheet",
    terms: ["csv", "json", "table"],
    preferredIds: ["csv-json", "json-csv"],
  },
  { phrase: "excel", terms: ["csv", "json"], preferredIds: ["csv-json", "json-csv"] },
  { phrase: "table", terms: ["csv", "json"] },
  { phrase: "yml", terms: ["yaml", "json"], preferredIds: ["yaml-json"] },
  { phrase: "config", terms: ["yaml", "json"], preferredIds: ["yaml-json", "json-formatter"] },

  // Developer tools
  { phrase: "prettify", terms: ["format", "pretty", "json"], preferredIds: ["json-formatter"] },
  { phrase: "beautify", terms: ["format", "pretty", "json"], preferredIds: ["json-formatter"] },
  {
    phrase: "validate json",
    terms: ["json", "formatter", "lint"],
    preferredIds: ["json-formatter"],
  },
  {
    phrase: "minify json",
    terms: ["json", "formatter", "compact"],
    preferredIds: ["json-formatter"],
  },
  { phrase: "lint", terms: ["format", "json", "regex"] },
  { phrase: "encode", terms: ["base64", "url", "qr"], preferredIds: ["base64", "url-codec"] },
  {
    phrase: "decode",
    terms: ["base64", "url", "jwt"],
    preferredIds: ["base64", "url-codec", "jwt-decoder"],
  },
  { phrase: "token", terms: ["jwt", "decoder", "auth"], preferredIds: ["jwt-decoder"] },
  { phrase: "bearer", terms: ["jwt", "decoder"], preferredIds: ["jwt-decoder"] },
  { phrase: "guid", terms: ["uuid", "id", "random"], preferredIds: ["uuid-generator"] },
  { phrase: "unique id", terms: ["uuid", "generator"], preferredIds: ["uuid-generator"] },
  { phrase: "epoch", terms: ["timestamp", "unix", "date", "time"], preferredIds: ["timestamp"] },
  { phrase: "unix time", terms: ["timestamp", "date", "epoch"], preferredIds: ["timestamp"] },
  { phrase: "date converter", terms: ["timestamp", "time"], preferredIds: ["timestamp"] },
  { phrase: "pattern", terms: ["regex", "match"], preferredIds: ["regex-tester"] },
  { phrase: "regular expression", terms: ["regex", "tester"], preferredIds: ["regex-tester"] },
  { phrase: "compare text", terms: ["diff", "compare", "changes"], preferredIds: ["diff-checker"] },
  { phrase: "differences", terms: ["diff", "compare"], preferredIds: ["diff-checker"] },
  { phrase: "escape url", terms: ["url", "codec", "encode"], preferredIds: ["url-codec"] },
  { phrase: "percent encoding", terms: ["url", "codec", "decode"], preferredIds: ["url-codec"] },

  // Text tools
  { phrase: "characters", terms: ["word", "count", "character"], preferredIds: ["word-count"] },
  { phrase: "reading time", terms: ["word", "count"], preferredIds: ["word-count"] },
  { phrase: "length", terms: ["word", "count", "units"], preferredIds: ["word-count", "units"] },
  {
    phrase: "uppercase",
    terms: ["case", "upper", "lower", "title"],
    preferredIds: ["case-converter"],
  },
  { phrase: "lowercase", terms: ["case", "upper", "lower"], preferredIds: ["case-converter"] },
  { phrase: "capitalise", terms: ["case", "title", "converter"], preferredIds: ["case-converter"] },
  { phrase: "capitalize", terms: ["case", "title", "converter"], preferredIds: ["case-converter"] },
  { phrase: "alphabetical", terms: ["sort", "lines", "az"], preferredIds: ["sort-lines"] },
  { phrase: "alphabetize", terms: ["sort", "lines"], preferredIds: ["sort-lines"] },
  { phrase: "order lines", terms: ["sort", "lines"], preferredIds: ["sort-lines"] },
  { phrase: "dedupe", terms: ["unique", "duplicate", "lines"], preferredIds: ["unique-lines"] },
  {
    phrase: "remove duplicates",
    terms: ["unique", "duplicate", "lines"],
    preferredIds: ["unique-lines"],
  },
  {
    phrase: "repeated lines",
    terms: ["unique", "duplicate", "lines"],
    preferredIds: ["unique-lines"],
  },
  { phrase: "md", terms: ["markdown", "preview"], preferredIds: ["markdown-preview"] },
  { phrase: "readme preview", terms: ["markdown", "preview"], preferredIds: ["markdown-preview"] },

  // Design
  { phrase: "hex color", terms: ["color", "rgb", "hsl"], preferredIds: ["color"] },
  { phrase: "rgb", terms: ["color", "hex", "hsl"], preferredIds: ["color"] },
  { phrase: "hsl", terms: ["color", "hex", "rgb"], preferredIds: ["color"] },
  { phrase: "colour", terms: ["color", "gradient"], preferredIds: ["color", "gradient"] },
  { phrase: "palette", terms: ["color", "gradient"], preferredIds: ["color", "gradient"] },
  { phrase: "background css", terms: ["gradient", "color"], preferredIds: ["gradient"] },

  // Files & Archives
  {
    phrase: "archive",
    terms: ["zip", "create", "extract"],
    preferredIds: ["zip-create", "zip-extract"],
  },
  { phrase: "bundle files", terms: ["zip", "create"], preferredIds: ["zip-create"] },
  { phrase: "unzip", terms: ["zip", "extract", "unpack"], preferredIds: ["zip-extract"] },
  { phrase: "unpack", terms: ["zip", "extract"], preferredIds: ["zip-extract"] },
  { phrase: "open zip", terms: ["zip", "extract"], preferredIds: ["zip-extract"] },
  { phrase: "folder zip", terms: ["zip", "create"], preferredIds: ["zip-create"] },

  // Security & Privacy
  { phrase: "passphrase", terms: ["password", "generator", "random"], preferredIds: ["password"] },
  { phrase: "strong password", terms: ["password", "generator"], preferredIds: ["password"] },
  { phrase: "random password", terms: ["password", "generator"], preferredIds: ["password"] },
  { phrase: "checksum", terms: ["sha256", "hash", "verify"], preferredIds: ["sha256"] },
  { phrase: "hash", terms: ["sha256", "checksum"], preferredIds: ["sha256"] },
  { phrase: "file integrity", terms: ["sha256", "checksum"], preferredIds: ["sha256"] },
  {
    phrase: "remove location",
    terms: ["exif", "metadata", "privacy", "gps"],
    preferredIds: ["exif-remover"],
  },
  {
    phrase: "strip metadata",
    terms: ["exif", "remover", "privacy"],
    preferredIds: ["exif-remover"],
  },
  { phrase: "photo privacy", terms: ["exif", "remover", "gps"], preferredIds: ["exif-remover"] },
  { phrase: "gps data", terms: ["exif", "remover"], preferredIds: ["exif-remover"] },
  { phrase: "camera info", terms: ["exif", "remover"], preferredIds: ["exif-remover"] },

  // Utilities, Business, Career
  { phrase: "barcode", terms: ["qr", "code"], preferredIds: ["qr"] },
  { phrase: "scan code", terms: ["qr", "code"], preferredIds: ["qr"] },
  { phrase: "kilometers", terms: ["units", "miles", "convert"], preferredIds: ["units"] },
  { phrase: "celsius", terms: ["units", "fahrenheit", "temperature"], preferredIds: ["units"] },
  { phrase: "pounds", terms: ["units", "kilograms", "weight"], preferredIds: ["units"] },
  {
    phrase: "discount",
    terms: ["percentage", "calculator"],
    preferredIds: ["percentage-calculator"],
  },
  {
    phrase: "percent change",
    terms: ["percentage", "calculator"],
    preferredIds: ["percentage-calculator"],
  },
  {
    phrase: "tip math",
    terms: ["percentage", "calculator"],
    preferredIds: ["percentage-calculator"],
  },
  {
    phrase: "loan",
    terms: ["emi", "mortgage", "interest", "monthly"],
    preferredIds: ["emi-calculator"],
  },
  { phrase: "mortgage", terms: ["emi", "calculator", "loan"], preferredIds: ["emi-calculator"] },
  {
    phrase: "monthly payment",
    terms: ["emi", "calculator", "loan"],
    preferredIds: ["emi-calculator"],
  },
  { phrase: "bill", terms: ["invoice", "receipt", "pdf"], preferredIds: ["invoice-generator"] },
  {
    phrase: "client invoice",
    terms: ["invoice", "generator", "pdf"],
    preferredIds: ["invoice-generator"],
  },
  { phrase: "cv", terms: ["resume", "job", "career"], preferredIds: ["resume"] },
  { phrase: "curriculum vitae", terms: ["resume", "career"], preferredIds: ["resume"] },
  { phrase: "job profile", terms: ["resume", "career"], preferredIds: ["resume"] },

  // Additional everyday phrasing & synonyms (160+ total coverage)
  {
    phrase: "make picture fit",
    terms: ["resize", "exact", "crop"],
    preferredIds: ["image-resize-exact", "image-crop"],
  },
  {
    phrase: "crop face",
    terms: ["passport", "crop", "photo"],
    preferredIds: ["passport-photo-maker", "image-crop"],
  },
  {
    phrase: "clean document",
    terms: ["document", "scan", "cleanup"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "brighten scan",
    terms: ["document", "scan", "cleanup"],
    preferredIds: ["document-scan-cleanup"],
  },
  {
    phrase: "black and white scan",
    terms: ["document", "scan", "cleanup"],
    preferredIds: ["document-scan-cleanup"],
  },
  { phrase: "heic converter", terms: ["heic", "jpg"], preferredIds: ["heic-to-jpg"] },
  { phrase: "apple photo", terms: ["heic", "jpg"], preferredIds: ["heic-to-jpg"] },
  { phrase: "turn pdf into images", terms: ["pdf", "images"], preferredIds: ["pdf-to-images"] },
  { phrase: "combine photos into pdf", terms: ["images", "pdf"], preferredIds: ["images-to-pdf"] },
  {
    phrase: "a4 pdf",
    terms: ["images", "pdf", "a4", "scan"],
    preferredIds: ["images-to-pdf", "document-scan-cleanup"],
  },
  { phrase: "letter pdf", terms: ["images", "pdf", "letter"], preferredIds: ["images-to-pdf"] },
  {
    phrase: "shrink pdf",
    terms: ["pdf", "compress", "smaller"],
    preferredIds: ["pdf-compress", "pdf-compress-to-size"],
  },
  {
    phrase: "shrink photo",
    terms: ["image", "compress", "smaller"],
    preferredIds: ["image-compress", "image-compress-to-size"],
  },
  { phrase: "make png jpg", terms: ["png", "jpg", "convert"], preferredIds: ["png-to-jpg"] },
  { phrase: "make jpg png", terms: ["jpg", "png", "convert"], preferredIds: ["jpg-to-png"] },
  {
    phrase: "webp converter",
    terms: ["webp", "jpg", "convert"],
    preferredIds: ["webp-to-jpg", "image-convert"],
  },
  {
    phrase: "text from scan",
    terms: ["ocr", "text", "image"],
    preferredIds: ["ocr-image-to-text"],
  },
  {
    phrase: "print passport",
    terms: ["photo", "sheet", "print", "passport"],
    preferredIds: ["photo-sheet-print", "passport-photo-maker"],
  },
  { phrase: "4x6 sheet", terms: ["photo", "sheet", "print"], preferredIds: ["photo-sheet-print"] },
  { phrase: "a4 sheet", terms: ["photo", "sheet", "print"], preferredIds: ["photo-sheet-print"] },

  // Wave B additions: images & PDFs
  {
    phrase: "remove background",
    terms: ["remove", "background", "cutout", "transparent"],
    preferredIds: ["remove-background", "remove-white-background", "green-screen-remover"],
  },
  {
    phrase: "cut out subject",
    terms: ["remove", "background", "transparent"],
    preferredIds: ["remove-background"],
  },
  {
    phrase: "take webcam photo",
    terms: ["webcam", "camera", "photo"],
    preferredIds: ["webcam-photo"],
  },
  {
    phrase: "camera snapshot",
    terms: ["webcam", "photo"],
    preferredIds: ["webcam-photo"],
  },
  {
    phrase: "svg to image",
    terms: ["svg", "png", "vector"],
    preferredIds: ["svg-to-png"],
  },
  {
    phrase: "make gif",
    terms: ["gif", "maker", "animated"],
    preferredIds: ["gif-maker"],
  },
  {
    phrase: "split gif",
    terms: ["gif", "frames", "extract"],
    preferredIds: ["gif-frames"],
  },
  {
    phrase: "word to pdf",
    terms: ["docx", "word", "pdf"],
    preferredIds: ["docx-to-pdf"],
  },
  {
    phrase: "powerpoint to pdf",
    terms: ["pptx", "powerpoint", "slides", "pdf"],
    preferredIds: ["pptx-to-pdf"],
  },
  {
    phrase: "password lock pdf",
    terms: ["pdf", "protect", "encrypt", "password"],
    preferredIds: ["pdf-protect"],
  },
  {
    phrase: "unlock pdf",
    terms: ["pdf", "unlock", "decrypt", "password"],
    preferredIds: ["pdf-unlock"],
  },
  {
    phrase: "black out pdf",
    terms: ["pdf", "redact", "secure"],
    preferredIds: ["pdf-redact", "image-redact"],
  },
  {
    phrase: "censor screenshot",
    terms: ["image", "redact", "pixelate"],
    preferredIds: ["image-redact", "image-pixelate"],
  },
  {
    phrase: "sign pdf",
    terms: ["pdf", "sign", "signature"],
    preferredIds: ["pdf-sign"],
  },
  {
    phrase: "compare images",
    terms: ["image", "compare", "slider"],
    preferredIds: ["image-compare"],
  },
  {
    phrase: "compare pdfs",
    terms: ["pdf", "compare", "diff"],
    preferredIds: ["pdf-compare"],
  },
  {
    phrase: "bates stamp",
    terms: ["pdf", "bates", "legal"],
    preferredIds: ["pdf-bates"],
  },
  {
    phrase: "booklet print",
    terms: ["pdf", "booklet", "n-up"],
    preferredIds: ["pdf-booklet", "pdf-n-up"],
  },

  // Wave C additions: media (audio/video/recorders)
  {
    phrase: "mute video",
    terms: ["mute", "video", "silent", "strip audio"],
    preferredIds: ["mute-video"],
  },
  {
    phrase: "remove audio from video",
    terms: ["mute", "video", "audio"],
    preferredIds: ["mute-video"],
  },
  {
    phrase: "video to gif",
    terms: ["video", "gif", "animated"],
    preferredIds: ["video-to-gif", "gif-maker"],
  },
  {
    phrase: "mp4 to gif",
    terms: ["video", "gif", "mp4"],
    preferredIds: ["video-to-gif"],
  },
  {
    phrase: "join audio",
    terms: ["audio", "joiner", "merge", "combine"],
    preferredIds: ["audio-joiner"],
  },
  {
    phrase: "merge mp3",
    terms: ["audio", "joiner", "merge"],
    preferredIds: ["audio-joiner"],
  },
  {
    phrase: "cut audio",
    terms: ["audio", "trim", "clip"],
    preferredIds: ["audio-trim"],
  },
  {
    phrase: "level audio loudness",
    terms: ["normalize", "audio", "loudness"],
    preferredIds: ["normalize-audio", "audio-volume"],
  },
  {
    phrase: "cut silent pauses",
    terms: ["remove", "silence", "audio"],
    preferredIds: ["remove-silence"],
  },
  {
    phrase: "voice memo recorder",
    terms: ["voice", "recorder", "microphone"],
    preferredIds: ["voice-recorder"],
  },
  {
    phrase: "record webcam",
    terms: ["webcam", "recorder", "camera", "video"],
    preferredIds: ["webcam-recorder", "webcam-photo"],
  },
  {
    phrase: "record screen",
    terms: ["screen", "recorder", "capture"],
    preferredIds: ["screen-recorder"],
  },
  {
    phrase: "sound wave image",
    terms: ["audio", "waveform", "wave"],
    preferredIds: ["audio-waveform"],
  },
  {
    phrase: "frequency spectrum",
    terms: ["audio", "spectrogram", "frequency"],
    preferredIds: ["audio-spectrogram"],
  },
  {
    phrase: "video screenshot",
    terms: ["video", "frame", "screenshot"],
    preferredIds: ["video-frame", "video-frames"],
  },

  // Wave D additions: data, developer, text
  {
    phrase: "analyze csv",
    terms: ["csv", "analyzer", "profile"],
    preferredIds: ["csv-analyzer"],
  },
  {
    phrase: "json to ts",
    terms: ["json", "typescript", "interface"],
    preferredIds: ["json-to-typescript"],
  },
  {
    phrase: "compare json",
    terms: ["json", "diff", "compare"],
    preferredIds: ["json-diff"],
  },
  {
    phrase: "query json path",
    terms: ["json", "path", "jq"],
    preferredIds: ["json-path"],
  },
  {
    phrase: "encrypt secret note",
    terms: ["encrypt", "text", "aes", "password"],
    preferredIds: ["encrypt-text"],
  },
  {
    phrase: "decrypt note",
    terms: ["decrypt", "text", "aes", "password"],
    preferredIds: ["decrypt-text"],
  },
  {
    phrase: "2fa authenticator",
    terms: ["totp", "generator", "2fa", "code"],
    preferredIds: ["totp-generator"],
  },
  {
    phrase: "unix permissions",
    terms: ["chmod", "calculator", "755"],
    preferredIds: ["chmod-calculator"],
  },
  {
    phrase: "cidr subnet",
    terms: ["subnet", "calculator", "cidr", "ip"],
    preferredIds: ["subnet-calculator", "cidr-splitter"],
  },
  {
    phrase: "remove utm tracking",
    terms: ["url", "cleaner", "utm"],
    preferredIds: ["url-cleaner", "utm-cleaner"],
  },
  {
    phrase: "curl to fetch",
    terms: ["curl", "converter", "fetch"],
    preferredIds: ["curl-converter", "fetch-generator"],
  },
  {
    phrase: "pretty sql",
    terms: ["sql", "formatter", "query"],
    preferredIds: ["sql-formatter"],
  },
  {
    phrase: "html to md",
    terms: ["html", "markdown"],
    preferredIds: ["html-to-markdown"],
  },
  {
    phrase: "table of contents",
    terms: ["markdown", "toc", "headings"],
    preferredIds: ["markdown-toc"],
  },
  {
    phrase: "grab emails from text",
    terms: ["extract", "emails"],
    preferredIds: ["extract-emails"],
  },
  {
    phrase: "hide emails logs",
    terms: ["redact", "text", "privacy"],
    preferredIds: ["text-redactor"],
  },
  {
    phrase: "stddev mean median",
    terms: ["standard", "deviation", "statistics"],
    preferredIds: ["standard-deviation", "statistics-calculator"],
  },
  {
    phrase: "ssh keygen",
    terms: ["ssh", "key", "generator"],
    preferredIds: ["ssh-key-generator", "key-pair-generator"],
  },

  // Wave E additions: design, files, security, utilities, business, social, career
  {
    phrase: "check text contrast wcag",
    terms: ["contrast", "checker", "wcag", "accessibility"],
    preferredIds: ["contrast-checker"],
  },
  {
    phrase: "frosted glass backdrop filter",
    terms: ["glassmorphism", "blur", "css"],
    preferredIds: ["glassmorphism-generator"],
  },
  {
    phrase: "optimize shrink svg",
    terms: ["svg", "optimizer", "minify"],
    preferredIds: ["svg-optimizer"],
  },
  {
    phrase: "lock file with password",
    terms: ["encrypt", "file", "aes", "password"],
    preferredIds: ["encrypt-file"],
  },
  {
    phrase: "unlock encrypted file",
    terms: ["decrypt", "file", "unlock"],
    preferredIds: ["decrypt-file"],
  },
  {
    phrase: "rename many files",
    terms: ["batch", "rename", "bulk", "files"],
    preferredIds: ["batch-rename"],
  },
  {
    phrase: "find duplicate files",
    terms: ["duplicate", "files", "deduplicate"],
    preferredIds: ["duplicate-files"],
  },
  {
    phrase: "create wifi qr code",
    terms: ["wifi", "qr", "password"],
    preferredIds: ["wifi-qr"],
  },
  {
    phrase: "scan decode qr image",
    terms: ["qr", "scanner", "decode"],
    preferredIds: ["qr-scanner"],
  },
  {
    phrase: "dice roller coin flip",
    terms: ["dice", "roller", "coin"],
    preferredIds: ["dice-roller"],
  },
  {
    phrase: "world city clocks",
    terms: ["world", "clock", "timezone"],
    preferredIds: ["world-clock", "timezone-converter"],
  },
  {
    phrase: "price quote estimate pdf",
    terms: ["quote", "estimate", "pdf"],
    preferredIds: ["quote", "proforma-invoice"],
  },
  {
    phrase: "split long x thread",
    terms: ["thread", "splitter", "twitter"],
    preferredIds: ["thread-splitter"],
  },
  {
    phrase: "instagram portrait size",
    terms: ["instagram", "post", "image", "resize"],
    preferredIds: ["instagram-post-image", "social-image-resizer"],
  },
  {
    phrase: "write cover letter pdf",
    terms: ["cover", "letter", "pdf", "job"],
    preferredIds: ["cover-letter"],
  },
  {
    phrase: "ats resume keyword check",
    terms: ["keyword", "match", "resume"],
    preferredIds: ["keyword-match"],
  },

  // Wave F extra offline tools
  {
    phrase: "verify sha256 download checksum",
    terms: ["checksum", "verifier", "sha256", "verify"],
    preferredIds: ["checksum-verifier"],
  },
  {
    phrase: "convert anything smart router",
    terms: ["smart", "file", "converter"],
    preferredIds: ["smart-file-converter"],
  },
  {
    phrase: "fill interactive pdf form",
    terms: ["pdf", "form", "filler", "acroform"],
    preferredIds: ["pdf-form-filler"],
  },
  {
    phrase: "edit mp3 video tags metadata",
    terms: ["media", "metadata", "editor", "id3"],
    preferredIds: ["media-metadata-editor"],
  },
  {
    phrase: "clean pasted formatting clipboard",
    terms: ["clipboard", "cleaner", "strip", "plain"],
    preferredIds: ["clipboard-cleaner"],
  },
  {
    phrase: "split trip expenses group budget",
    terms: ["expense", "splitter", "budget", "group"],
    preferredIds: ["expense-splitter"],
  },
  {
    phrase: "check secret api key leaks",
    terms: ["secret", "scanner", "leak", "token"],
    preferredIds: ["secret-scanner"],
  },
  {
    phrase: "study flashcards quiz flip",
    terms: ["flashcard", "maker", "study"],
    preferredIds: ["flashcard-maker"],
  },
];
