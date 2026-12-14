import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { jsonToCsv } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("data/json-csv", () => {
  it("converts sample.json fixture to golden sample.csv", () => {
    expect(tool.id).toBe("json-csv");
    const json = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.json"), "utf8");
    const expectedCsv = fs
      .readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"), "utf8")
      .trim();
    const out = jsonToCsv(json);
    expect(out.rowCount).toBe(2);
    expect(out.csv).toBe(expectedCsv);
  });

  it("rejects empty or invalid JSON", () => {
    expect(() => jsonToCsv("")).toThrow();
    expect(() => jsonToCsv("[]")).toThrow();
    expect(() => jsonToCsv("{bad json")).toThrow();
  });

  it("escapes embedded commas and quotes and handles 5,000 rows", () => {
    const items = Array.from({ length: 5000 }, (_, i) => ({
      id: i,
      note: 'hello, "world"',
    }));
    const out = jsonToCsv(JSON.stringify(items));
    expect(out.rowCount).toBe(5000);
    expect(out.csv).toContain('"hello, ""world"""');
  });
});
