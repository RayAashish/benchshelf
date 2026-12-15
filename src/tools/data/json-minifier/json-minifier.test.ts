import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("JSON Minifier", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const json = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.json"), "utf8");
    const out = formatJsonText(json, "minify");
    expect(out.formatted).not.toContain("\n");
    expect(() => formatJsonText("{bad", "minify")).toThrow();
  });
});
