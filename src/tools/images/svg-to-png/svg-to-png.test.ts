import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertSvgBytesToImage } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("SVG to PNG", () => {
  it("reads sample.svg fixture cleanly and exposes ready contract", () => {
    const svg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.svg"), "utf8");
    expect(svg).toContain("<svg");
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects empty or non-svg text safely", async () => {
    await expect(convertSvgBytesToImage("", { width: 256 })).rejects.toThrow();
    await expect(convertSvgBytesToImage("<div>not svg</div>", { width: 256 })).rejects.toThrow();
  });
});
