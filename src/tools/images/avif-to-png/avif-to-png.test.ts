import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertAvifImage } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("AVIF To PNG", () => {
  it("reads sample.avif fixture and exposes ready contract", () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.avif"));
    expect(sample.byteLength).toBeGreaterThan(20);
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects empty or truncated bytes cleanly", async () => {
    await expect(convertAvifImage(new Uint8Array([]), "empty.avif", "png")).rejects.toThrow();
    await expect(
      convertAvifImage(new Uint8Array([1, 2, 3]), "short.avif", "png")
    ).rejects.toThrow();
  });
});
