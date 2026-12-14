import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("developer/json-formatter", () => {
  it("formats and minifies sample.json deterministically", () => {
    expect(tool.id).toBe("json-formatter");
    const raw = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.json"), "utf8");
    const minified = formatJsonText(raw, "minify");
    expect(minified.formatted).not.toContain("\n");
    const pretty = formatJsonText(minified.formatted, "pretty-2");
    expect(pretty.formatted).toBe(raw.trim());
  });

  it("rejects empty and malformed JSON", () => {
    expect(() => formatJsonText("", "pretty-2")).toThrow();
    expect(() => formatJsonText('{"a":1,}', "pretty-2")).toThrow(/Invalid JSON/);
  });

  it("handles large JSON arrays cleanly", () => {
    const big = JSON.stringify(Array.from({ length: 2000 }, (_, i) => ({ id: i })));
    const out = formatJsonText(big, "pretty-2");
    expect(out.valid).toBe(true);
    expect(out.formatted.split("\n").length).toBeGreaterThan(2000);
  });
});
