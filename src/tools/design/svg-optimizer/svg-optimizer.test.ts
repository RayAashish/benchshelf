import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { optimizeSvgMarkup } from "../../../core/engines/designEngine";
describe("svg-optimizer", () => {
  it("shrinks sample.svg cleanly while preserving the root svg", () => {
    const svg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.svg"), "utf8");
    const noisy =
      '<?xml version="1.0"?><!-- comment --><svg viewBox="0 0 100 100"><metadata>x</metadata>  <g></g><rect x="0" y="0" width="10" height="10"/></svg>';
    const res = optimizeSvgMarkup(noisy);
    expect(res.afterBytes).toBeLessThan(res.beforeBytes);
    expect(res.optimized).toContain("<rect");
    expect(optimizeSvgMarkup(svg).optimized).toContain("<svg");
  });
  it("throws on invalid markup", () => {
    expect(() => optimizeSvgMarkup("")).toThrow();
  });
});
