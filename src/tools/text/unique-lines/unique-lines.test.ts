import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { uniqueLines } from "../../../core/engines/textLines";
import { tool } from "./index";

describe("text/unique-lines", () => {
  it("deduplicates sample.txt preserving order", () => {
    expect(tool.id).toBe("unique-lines");
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.txt"), "utf8");
    const res = uniqueLines(sample, { ignoreCase: true, removeEmpty: true });
    expect(res.output).toBe("Banana\napple\ncherry");
    expect(res.uniqueCount).toBe(3);

    const exact = uniqueLines(sample, { ignoreCase: false, removeEmpty: true });
    expect(exact.uniqueCount).toBe(5);
  });

  it("rejects empty text and deduplicates 10,000 lines fast", () => {
    expect(() => uniqueLines("   ")).toThrow();
    const lines = Array.from({ length: 10000 }, (_, i) => `item-${i % 250}`).join("\n");
    const out = uniqueLines(lines);
    expect(out.uniqueCount).toBe(250);
  });
});
