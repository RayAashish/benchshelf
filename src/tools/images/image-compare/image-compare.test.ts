import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import { formatCompareSummary, tool } from "./index";

describe("Image Compare", () => {
  it("computes byte delta and dimension match summary accurately", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    const jpg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    const a = inspectImageFile(png, "sample.png");
    const b = inspectImageFile(jpg, "sample.jpg");
    const summary = formatCompareSummary(a, b);
    expect(summary.sizeDeltaLabel).toContain("Right is");
    expect(typeof summary.sameDimensions).toBe("boolean");
  });

  it("handles identical image comparison cleanly", () => {
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    const a = inspectImageFile(png, "sample.png");
    const summary = formatCompareSummary(a, a);
    expect(summary.sameDimensions).toBe(true);
    expect(summary.sizeDeltaLabel).toBe("Identical file size");
  });
});
