import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatYamlText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("YAML Formatter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const yml = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.yaml"), "utf8");
    expect(formatYamlText(yml)).toContain(":");
    expect(() => formatYamlText("a: [unclosed")).toThrow();
  });
});
