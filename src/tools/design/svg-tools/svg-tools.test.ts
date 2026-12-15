import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectSvgMarkup, optimizeSvgMarkup } from "../../../core/engines/designEngine";
describe("svg-tools", () => {
  it("reads sample.svg safely for preview and cleanup", () => {
    const svg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.svg"), "utf8");
    const info = inspectSvgMarkup(svg);
    expect(info.byteSize).toBeGreaterThan(0);
    expect(optimizeSvgMarkup(svg).optimized).toContain("<svg");
  });
});
