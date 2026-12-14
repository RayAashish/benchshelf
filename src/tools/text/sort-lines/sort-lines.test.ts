import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sortLines } from "../../../core/engines/textLines";
import { tool } from "./index";

describe("text/sort-lines", () => {
  it("sorts sample.txt alphabetically, numerically, and by length", () => {
    expect(tool.id).toBe("sort-lines");
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.txt"), "utf8");
    const az = sortLines(sample, "az", { ignoreCase: true, removeEmpty: true });
    expect(az.output.split("\n")[0].toLowerCase()).toBe("apple");

    const nums = sortLines("10\n2\n30\n1", "numeric");
    expect(nums.output).toBe("1\n2\n10\n30");

    const len = sortLines("longest\na\nmid", "length");
    expect(len.output).toBe("a\nmid\nlongest");
  });

  it("rejects empty text and sorts 10,000 lines cleanly", () => {
    expect(() => sortLines("  ", "az")).toThrow();
    const lines = Array.from({ length: 10000 }, (_, i) => String(10000 - i)).join("\n");
    const out = sortLines(lines, "numeric");
    expect(out.lineCount).toBe(10000);
    expect(out.output.startsWith("1\n2\n")).toBe(true);
  });
});
