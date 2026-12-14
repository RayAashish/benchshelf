import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { csvToJson } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("data/csv-json", () => {
  it("converts sample.csv fixture into structured JSON matching golden output", () => {
    expect(tool.id).toBe("csv-json");
    const csv = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"), "utf8");
    const expected = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.json"), "utf8")
    );
    const out = csvToJson(csv);
    expect(out.rowCount).toBe(2);
    expect(JSON.parse(out.json)).toEqual(expected);
  });

  it("rejects empty or unclosed-quote CSV inputs", () => {
    expect(() => csvToJson("   ")).toThrow();
    expect(() => csvToJson('name,city\n"Ada,London')).toThrow();
  });

  it("handles 5,000 CSV rows cleanly", () => {
    const lines = ["id,name"];
    for (let i = 0; i < 5000; i++) lines.push(`${i},Item ${i}`);
    const out = csvToJson(lines.join("\n"), { pretty: false });
    expect(out.rowCount).toBe(5000);
  });
});
