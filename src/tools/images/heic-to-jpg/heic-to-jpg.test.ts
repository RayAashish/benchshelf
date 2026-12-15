import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertHeicImage } from "../../../core/engines/formImageEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/heic-to-jpg", () => {
  it("exports valid metadata and guide", () => {
    expect(tool.id).toBe("heic-to-jpg");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.accepts).toContain(".heic");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("decodes real sample.heic fixture offline and rejects invalid/empty input", async () => {
    const heic = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.heic")));
    const out = await convertHeicImage(heic, "sample.heic", { format: "jpg", quality: 88 });
    expect(out.width).toBe(64);
    expect(out.height).toBe(64);
    expect(out.bytes.byteLength).toBeGreaterThan(0);

    await expect(convertHeicImage(new Uint8Array(), "empty.heic")).rejects.toThrow();
    await expect(convertHeicImage(new Uint8Array([1, 2, 3, 4]), "bad.heic")).rejects.toThrow();
  });
});
