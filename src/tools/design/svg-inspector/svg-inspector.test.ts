import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectSvgMarkup } from "../../../core/engines/designEngine";
describe("svg-inspector", () => {
  it("inspects the sample.svg fixture and flags script hazards", () => {
    const svg = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.svg"), "utf8");
    const info = inspectSvgMarkup(svg);
    expect(info.byteSize).toBeGreaterThan(20);
    const unsafe = inspectSvgMarkup('<svg onload="alert(1)"><script>x</script><rect/></svg>');
    expect(unsafe.safetyIssues.length).toBe(2);
  });
  it("rejects empty or non-SVG inputs", () => {
    expect(() => inspectSvgMarkup("hello world")).toThrow();
  });
});
