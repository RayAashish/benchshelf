const PASSPHRASE_WORDS = [
  "amber",
  "anchor",
  "apple",
  "apron",
  "arch",
  "arrow",
  "aspen",
  "atlas",
  "autumn",
  "badge",
  "baker",
  "bamboo",
  "banjo",
  "barley",
  "barn",
  "barrel",
  "basin",
  "basket",
  "beacon",
  "beaver",
  "beech",
  "berry",
  "bicycle",
  "birch",
  "biscuit",
  "blanket",
  "blossom",
  "bluebird",
  "boat",
  "boulder",
  "branch",
  "bread",
  "breeze",
  "brick",
  "bridge",
  "brook",
  "brush",
  "bucket",
  "cabin",
  "cactus",
  "cairn",
  "camera",
  "candle",
  "canoe",
  "canvas",
  "canyon",
  "cape",
  "cardinal",
  "carrot",
  "cart",
  "castle",
  "cedar",
  "cello",
  "chalk",
  "clover",
  "cobble",
  "coffee",
  "compass",
  "copper",
  "coral",
  "corner",
  "cottage",
  "cotton",
  "cradle",
  "crane",
  "creek",
  "cricket",
  "crown",
  "crystal",
  "cypress",
  "daisy",
  "dancer",
  "dawn",
  "desert",
  "dew",
  "diamond",
  "dolphin",
  "domino",
  "donkey",
  "doorway",
  "dragon",
  "drum",
  "dune",
  "eagle",
  "earth",
  "echo",
  "ember",
  "emerald",
  "engine",
  "falcon",
  "farm",
  "feather",
  "fennel",
  "fern",
  "ferry",
  "field",
  "fig",
  "finch",
  "fjord",
  "flame",
  "flannel",
  "flint",
  "flower",
  "flute",
  "forest",
  "fossil",
  "fountain",
  "fox",
  "frost",
  "garden",
  "garlic",
  "garnet",
  "gate",
  "gazelle",
  "geyser",
  "ginger",
  "glacier",
  "glass",
  "glen",
  "globe",
  "goldfinch",
  "goose",
  "granite",
  "grape",
  "gravel",
  "greenhouse",
  "griffin",
  "grove",
  "guitar",
  "gull",
  "harbor",
  "harp",
  "harvest",
  "hawk",
  "hazel",
  "hearth",
  "heather",
  "hedge",
  "helmet",
  "heron",
  "hickory",
  "hilltop",
  "hollow",
  "honey",
  "horizon",
  "horn",
  "horse",
  "hummingbird",
  "icicle",
  "indigo",
  "inlet",
  "iris",
  "island",
  "ivory",
  "ivy",
  "jacket",
  "jade",
  "jasmine",
  "jay",
  "jeep",
  "juniper",
  "kayak",
  "kelp",
  "kettle",
  "key",
  "kestrel",
  "kite",
  "kitten",
  "knoll",
  "koala",
  "ladder",
  "lagoon",
  "lake",
  "lamp",
  "lantern",
  "larch",
  "lark",
  "latch",
  "laurel",
  "lavender",
  "lawn",
  "leaf",
  "lemon",
  "leopard",
  "lichen",
  "lighthouse",
  "lilac",
  "lily",
  "lime",
  "linen",
  "lion",
  "lizard",
  "llama",
  "locket",
  "locust",
  "lodge",
  "lotus",
  "lumber",
  "lunar",
  "lyre",
  "magnet",
  "magpie",
  "mahogany",
  "mailbox",
  "mandolin",
  "mango",
  "manor",
  "maple",
  "marble",
  "marigold",
  "marina",
  "marmot",
  "marsh",
  "martin",
  "meadow",
  "melon",
  "mercury",
  "mesa",
  "mill",
  "mineral",
  "mint",
  "mirror",
  "mist",
  "mitten",
  "monarch",
  "moonlight",
  "moose",
  "morning",
  "moss",
  "moth",
  "mountain",
  "mouse",
  "muffin",
  "mulberry",
  "mushroom",
  "mustard",
  "myrtle",
  "narwhal",
  "nectar",
  "needle",
  "nest",
  "nettle",
  "nimbus",
  "north",
  "nutmeg",
  "oak",
  "oasis",
  "oatmeal",
  "ocean",
  "ochre",
  "olive",
  "onyx",
  "opal",
  "orange",
  "orchard",
  "orchid",
  "oriole",
  "osprey",
  "otter",
  "owl",
  "paddle",
  "pagoda",
  "paint",
  "palace",
  "palm",
  "panda",
  "pansy",
  "panther",
  "paper",
  "parcel",
  "parrot",
  "parsley",
  "pasture",
  "patch",
  "path",
  "peach",
  "peacock",
  "peak",
  "peanut",
  "pear",
  "pearl",
  "pebble",
  "pelican",
  "pencil",
  "penguin",
  "penny",
  "pepper",
  "perch",
  "petal",
  "pewter",
  "pheasant",
  "piano",
  "picnic",
  "pigeon",
  "pillow",
  "pine",
  "pineapple",
  "pioneer",
  "pipit",
  "pirate",
  "pitcher",
  "planet",
  "plank",
  "plaza",
  "plover",
  "plum",
  "plume",
  "pocket",
  "pod",
  "poem",
  "pointer",
  "pollen",
  "pond",
  "pony",
  "poplar",
  "poppy",
  "porch",
  "porpoise",
  "portal",
  "pottery",
  "prairie",
  "pretzel",
  "primrose",
  "prism",
  "puffin",
  "pumpkin",
  "quartz",
  "quail",
  "quarry",
  "quilt",
  "quince",
  "rabbit",
  "raccoon",
  "radish",
  "raft",
  "rainbow",
  "raindrop",
  "raisin",
  "ramble",
  "ranch",
  "ranger",
  "raven",
  "redwood",
  "reef",
  "reindeer",
  "ribbon",
  "ridge",
  "ripple",
  "river",
  "road",
  "robin",
  "rocket",
  "rosemary",
  "rowan",
  "ruby",
  "rudder",
  "runner",
  "rust",
  "saddle",
  "safari",
  "saffron",
  "sage",
  "sail",
  "sailboat",
  "salmon",
  "salt",
  "sand",
  "sandstone",
  "sapphire",
  "saturn",
  "scaffold",
  "scarf",
  "schooner",
  "scone",
  "scooter",
  "scroll",
  "sculptor",
  "seabird",
  "seagull",
  "seal",
  "seashore",
  "season",
  "seedling",
  "sequoia",
  "shadow",
  "shallot",
  "shamrock",
  "shell",
  "shelter",
  "shepherd",
  "shield",
  "shingle",
  "ship",
  "shore",
  "shovel",
  "shrub",
  "shutter",
  "silver",
  "sketch",
  "skylark",
  "slate",
  "sled",
  "slipper",
  "slope",
  "smoke",
  "snail",
  "snapdragon",
  "snow",
  "snowdrop",
  "soap",
  "socket",
  "solstice",
  "songbird",
  "sorrel",
  "south",
  "sparrow",
  "spice",
  "spider",
  "spindle",
  "spiral",
  "sponge",
  "spool",
  "spoon",
  "spring",
  "sprout",
  "spruce",
  "square",
  "squirrel",
  "stable",
  "stage",
  "starlight",
  "starling",
  "station",
  "statue",
  "steam",
  "steel",
  "steeple",
  "steppe",
  "stone",
  "stork",
  "storm",
  "stream",
  "stride",
  "string",
  "studio",
  "stump",
  "sugar",
  "summer",
  "summit",
  "sunbeam",
  "sundial",
  "sunflower",
  "sunrise",
  "sunset",
  "surf",
  "swallow",
  "swan",
  "sweater",
  "sycamore",
  "tablet",
  "tackle",
  "tangerine",
  "tapestry",
  "tarmac",
  "tea",
  "teacup",
  "teal",
  "temple",
  "terrace",
  "thimble",
  "thistle",
  "thorn",
  "thrush",
  "thunder",
  "thyme",
  "ticket",
  "tide",
  "tiger",
  "timber",
  "timpani",
  "tinsel",
  "toad",
  "toaster",
  "topaz",
  "torch",
  "tortoise",
  "toucan",
  "tower",
  "tractor",
  "trail",
  "train",
  "trampoline",
  "treasure",
  "treehouse",
  "trellis",
  "trench",
  "triangle",
  "tributary",
  "trilogy",
  "trinket",
  "trombone",
  "trough",
  "trout",
  "trowel",
  "trumpet",
  "tulip",
  "tumble",
  "tundra",
  "tunnel",
  "turnip",
  "turtle",
  "twilight",
  "twig",
  "umbrella",
  "unicorn",
  "upland",
  "urchin",
  "valley",
  "vanilla",
  "velvet",
  "veranda",
  "vermilion",
  "vessel",
  "viaduct",
  "violin",
  "violet",
  "vireo",
  "vivid",
  "volcano",
  "voyage",
  "waffle",
  "wagon",
  "walnut",
  "walrus",
  "wand",
  "warbler",
  "waterfall",
  "waterlily",
  "weasel",
  "weather",
  "weaver",
  "wedge",
  "weekend",
  "well",
  "west",
  "whale",
  "wheat",
  "wheel",
  "whistle",
  "wildflower",
  "willow",
  "wind",
  "windmill",
  "window",
  "wing",
  "winter",
  "wisteria",
  "wolf",
  "wombat",
  "woodland",
  "woodpecker",
  "workshop",
  "wren",
  "yacht",
  "yarrow",
  "yellow",
  "yew",
  "yonder",
  "zenith",
  "zephyr",
];

function randomIntBelow(limit: number): number {
  const max = Math.floor(0x100000000 / limit) * limit;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= max);
  return val % limit;
}

export function generatePassphrase(
  opts: {
    words?: number;
    separator?: string;
    capitalize?: boolean;
    includeNumber?: boolean;
  } = {}
): { passphrase: string; entropyBits: number; wordCount: number } {
  const wordCount = Math.max(3, Math.min(12, Math.round(opts.words ?? 5)));
  const separator = opts.separator ?? "-";
  const picked: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    let w = PASSPHRASE_WORDS[randomIntBelow(PASSPHRASE_WORDS.length)];
    if (opts.capitalize) {
      w = w.charAt(0).toUpperCase() + w.slice(1);
    }
    picked.push(w);
  }
  let suffix = "";
  let extraBits = 0;
  if (opts.includeNumber) {
    suffix = String(randomIntBelow(90) + 10);
    extraBits = Math.log2(90);
  }
  const passphrase = suffix
    ? `${picked.join(separator)}${separator}${suffix}`
    : picked.join(separator);
  const entropyBits = Math.round(wordCount * Math.log2(PASSPHRASE_WORDS.length) + extraBits);
  return { passphrase, entropyBits, wordCount };
}

export function generatePins(
  opts: {
    length?: number;
    count?: number;
    avoidSequential?: boolean;
  } = {}
): string[] {
  const length = Math.max(3, Math.min(12, Math.round(opts.length ?? 6)));
  const count = Math.max(1, Math.min(20, Math.round(opts.count ?? 5)));
  const out: string[] = [];
  let attempts = 0;
  while (out.length < count && attempts < count * 30) {
    attempts++;
    let pin = "";
    for (let i = 0; i < length; i++) {
      pin += String(randomIntBelow(10));
    }
    if (opts.avoidSequential) {
      const allSame = new Set(pin.split("")).size === 1;
      let isSeq = true;
      for (let i = 1; i < pin.length; i++) {
        if (Math.abs(Number(pin[i]) - Number(pin[i - 1])) !== 1) {
          isSeq = false;
          break;
        }
      }
      if (allSame || (length >= 3 && isSeq)) continue;
    }
    out.push(pin);
  }
  return out;
}

export function generateRandomHexTokens(
  opts: {
    byteLength?: number;
    count?: number;
    uppercase?: boolean;
    colonSeparated?: boolean;
  } = {}
): string[] {
  const byteLength = Math.max(4, Math.min(128, Math.round(opts.byteLength ?? 32)));
  const count = Math.max(1, Math.min(20, Math.round(opts.count ?? 3)));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const buf = new Uint8Array(byteLength);
    crypto.getRandomValues(buf);
    const parts = Array.from(buf, (b) => b.toString(16).padStart(2, "0"));
    const joined = opts.colonSeparated ? parts.join(":") : parts.join("");
    out.push(opts.uppercase ? joined.toUpperCase() : joined);
  }
  return out;
}

export function generateRandomBase64Tokens(
  opts: {
    byteLength?: number;
    count?: number;
    urlSafe?: boolean;
  } = {}
): string[] {
  const byteLength = Math.max(8, Math.min(128, Math.round(opts.byteLength ?? 32)));
  const count = Math.max(1, Math.min(20, Math.round(opts.count ?? 3)));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const buf = new Uint8Array(byteLength);
    crypto.getRandomValues(buf);
    let b64 = btoa(String.fromCharCode(...buf));
    if (opts.urlSafe) {
      b64 = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    out.push(b64);
  }
  return out;
}

export interface ExifTagEntry {
  group: string;
  tag: string;
  value: string;
}

export interface ExifInspectionReport {
  format: "JPEG" | "PNG" | "WebP";
  width: number | null;
  height: number | null;
  hasMetadata: boolean;
  hasGps: boolean;
  gpsSummary: string | null;
  entries: ExifTagEntry[];
}

function readU16(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  if (offset + 2 > bytes.byteLength) return 0;
  return littleEndian
    ? bytes[offset] | (bytes[offset + 1] << 8)
    : (bytes[offset] << 8) | bytes[offset + 1];
}

function readU32(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  if (offset + 4 > bytes.byteLength) return 0;
  return littleEndian
    ? (bytes[offset] |
        (bytes[offset + 1] << 8) |
        (bytes[offset + 2] << 16) |
        (bytes[offset + 3] << 24)) >>>
        0
    : ((bytes[offset] << 24) |
        (bytes[offset + 1] << 16) |
        (bytes[offset + 2] << 8) |
        bytes[offset + 3]) >>>
        0;
}

const EXIF_TAG_NAMES: Record<number, string> = {
  0x010f: "Camera Make",
  0x0110: "Camera Model",
  0x0112: "Orientation",
  0x011a: "X Resolution",
  0x011b: "Y Resolution",
  0x0131: "Software",
  0x0132: "Date/Time",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x829a: "Exposure Time",
  0x829d: "F-Number",
  0x8769: "Exif IFD Pointer",
  0x8825: "GPS IFD Pointer",
  0x8827: "ISO Speed",
  0x9003: "Date/Time Original",
  0x920a: "Focal Length",
  0xa434: "Lens Model",
};

function parseTiffExif(
  tiff: Uint8Array,
  entries: ExifTagEntry[]
): { hasGps: boolean; gpsSummary: string | null } {
  if (tiff.byteLength < 8) return { hasGps: false, gpsSummary: null };
  const le = tiff[0] === 0x49 && tiff[1] === 0x49;
  const be = tiff[0] === 0x4d && tiff[1] === 0x4d;
  if (!le && !be) return { hasGps: false, gpsSummary: null };
  if (readU16(tiff, 2, le) !== 42) return { hasGps: false, gpsSummary: null };
  const ifd0Offset = readU32(tiff, 4, le);
  let exifPtr = 0;
  let gpsPtr = 0;

  const parseIfd = (offset: number, group: string) => {
    if (offset + 2 > tiff.byteLength) return;
    const count = readU16(tiff, offset, le);
    for (let i = 0; i < count; i++) {
      const entry = offset + 2 + i * 12;
      if (entry + 12 > tiff.byteLength) break;
      const tag = readU16(tiff, entry, le);
      const type = readU16(tiff, entry + 2, le);
      const valCount = readU32(tiff, entry + 4, le);
      const valOrOffset = readU32(tiff, entry + 8, le);
      if (tag === 0x8769) {
        exifPtr = valOrOffset;
        continue;
      }
      if (tag === 0x8825) {
        gpsPtr = valOrOffset;
        continue;
      }
      const label = EXIF_TAG_NAMES[tag] ?? `Tag 0x${tag.toString(16).toUpperCase()}`;
      let valStr = String(valOrOffset);
      if (type === 2 && valCount > 0) {
        const start = valCount <= 4 ? entry + 8 : valOrOffset;
        if (start + valCount <= tiff.byteLength) {
          valStr = Array.from(tiff.subarray(start, start + valCount - 1), (b) =>
            b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ""
          )
            .join("")
            .trim();
        }
      } else if (type === 3) {
        valStr = String(readU16(tiff, entry + 8, le));
      } else if (type === 5 && valOrOffset + 8 <= tiff.byteLength) {
        const num = readU32(tiff, valOrOffset, le);
        const den = readU32(tiff, valOrOffset + 4, le) || 1;
        valStr = den === 1 ? String(num) : `${num}/${den} (${Number((num / den).toFixed(2))})`;
      }
      if (EXIF_TAG_NAMES[tag] && valStr) {
        entries.push({ group, tag: label, value: valStr });
      }
    }
  };

  parseIfd(ifd0Offset, "EXIF");
  if (exifPtr > 0) parseIfd(exifPtr, "Camera");
  let hasGps = false;
  let gpsSummary: string | null = null;
  if (gpsPtr > 0 && gpsPtr + 2 <= tiff.byteLength) {
    const gpsCount = readU16(tiff, gpsPtr, le);
    if (gpsCount > 0) {
      hasGps = true;
      gpsSummary = `GPS location tags detected (${gpsCount} fields). Use Strip EXIF before sharing.`;
      entries.push({ group: "GPS", tag: "Location Tags", value: `${gpsCount} fields present` });
    }
  }
  return { hasGps, gpsSummary };
}

export function inspectImageMetadata(bytes: Uint8Array): ExifInspectionReport {
  if (bytes.byteLength < 12) {
    throw new Error("That file is too small to be a valid image.");
  }

  const entries: ExifTagEntry[] = [];
  let hasGps = false;
  let gpsSummary: string | null = null;

  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    let width: number | null = null;
    let height: number | null = null;
    let offset = 2;
    while (offset + 4 <= bytes.byteLength) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      if (marker === 0xda || marker === 0xd9) break;
      const len = (bytes[offset + 2] << 8) | bytes[offset + 3];
      if (len < 2 || offset + 2 + len > bytes.byteLength) break;
      const payload = bytes.subarray(offset + 4, offset + 2 + len);
      if (marker >= 0xc0 && marker <= 0xc3 && payload.byteLength >= 5) {
        height = (payload[1] << 8) | payload[2];
        width = (payload[3] << 8) | payload[4];
      } else if (marker === 0xe1) {
        const header = String.fromCharCode(...payload.subarray(0, 6));
        if (header === "Exif\0\0") {
          const parsed = parseTiffExif(payload.subarray(6), entries);
          hasGps = hasGps || parsed.hasGps;
          gpsSummary = gpsSummary ?? parsed.gpsSummary;
        } else if (
          new TextDecoder().decode(payload.subarray(0, 32)).includes("adobe.com/xap") ||
          header.startsWith("<x:")
        ) {
          entries.push({ group: "XMP", tag: "Embedded XMP", value: `${payload.byteLength} bytes` });
        }
      } else if (marker === 0xed) {
        entries.push({
          group: "IPTC",
          tag: "Photoshop/IPTC Block",
          value: `${payload.byteLength} bytes`,
        });
      } else if (marker === 0xfe) {
        const text = new TextDecoder().decode(payload).trim();
        if (text)
          entries.push({ group: "Comment", tag: "JPEG Comment", value: text.slice(0, 120) });
      }
      offset += 2 + len;
    }
    return {
      format: "JPEG",
      width,
      height,
      hasMetadata: entries.length > 0,
      hasGps,
      gpsSummary,
      entries,
    };
  }

  // PNG
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    let width: number | null = null;
    let height: number | null = null;
    let offset = 8;
    while (offset + 12 <= bytes.byteLength) {
      const length = readU32(bytes, offset, false);
      const type = String.fromCharCode(
        bytes[offset + 4],
        bytes[offset + 5],
        bytes[offset + 6],
        bytes[offset + 7]
      );
      if (offset + 12 + length > bytes.byteLength) break;
      const data = bytes.subarray(offset + 8, offset + 8 + length);
      if (type === "IHDR" && length >= 8) {
        width = readU32(data, 0, false);
        height = readU32(data, 4, false);
      } else if (type === "tEXt" || type === "iTXt") {
        const nul = data.indexOf(0);
        const key = new TextDecoder().decode(nul >= 0 ? data.subarray(0, nul) : data);
        const val =
          nul >= 0
            ? new TextDecoder().decode(data.subarray(nul + 1, Math.min(data.byteLength, nul + 140)))
            : "";
        entries.push({
          group: `PNG ${type}`,
          tag: key || "Text Chunk",
          value: val.replace(/\0/g, " ").trim() || `${length} bytes`,
        });
      } else if (type === "eXIf") {
        const parsed = parseTiffExif(data, entries);
        hasGps = hasGps || parsed.hasGps;
        gpsSummary = gpsSummary ?? parsed.gpsSummary;
      } else if (type === "IEND") {
        break;
      }
      offset += 12 + length;
    }
    return {
      format: "PNG",
      width,
      height,
      hasMetadata: entries.length > 0,
      hasGps,
      gpsSummary,
      entries,
    };
  }

  // WebP
  if (
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF" &&
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === "WEBP"
  ) {
    let offset = 12;
    let width: number | null = null;
    let height: number | null = null;
    while (offset + 8 <= bytes.byteLength) {
      const chunkId = String.fromCharCode(
        bytes[offset],
        bytes[offset + 1],
        bytes[offset + 2],
        bytes[offset + 3]
      );
      const size = readU32(bytes, offset + 4, true);
      const padded = size + (size % 2);
      const data = bytes.subarray(offset + 8, Math.min(bytes.byteLength, offset + 8 + size));
      if (chunkId === "VP8X" && data.byteLength >= 10) {
        width = 1 + (data[4] | (data[5] << 8) | (data[6] << 16));
        height = 1 + (data[7] | (data[8] << 8) | (data[9] << 16));
      } else if (chunkId === "EXIF") {
        const tiff =
          String.fromCharCode(...data.subarray(0, 6)) === "Exif\0\0" ? data.subarray(6) : data;
        const parsed = parseTiffExif(tiff, entries);
        hasGps = hasGps || parsed.hasGps;
        gpsSummary = gpsSummary ?? parsed.gpsSummary;
      } else if (chunkId === "XMP ") {
        entries.push({ group: "WebP XMP", tag: "Embedded XMP", value: `${size} bytes` });
      }
      offset += 8 + padded;
    }
    return {
      format: "WebP",
      width,
      height,
      hasMetadata: entries.length > 0,
      hasGps,
      gpsSummary,
      entries,
    };
  }

  throw new Error("EXIF viewer supports JPEG, PNG, and WebP photos.");
}
