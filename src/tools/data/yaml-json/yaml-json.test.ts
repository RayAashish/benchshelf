import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertYamlAndJson } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("data/yaml-json", () => {
  it("converts sample.yaml to JSON and back cleanly", () => {
    expect(tool.id).toBe("yaml-json");
    const yaml = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.yaml"), "utf8");
    const json = convertYamlAndJson(yaml, "yaml-to-json");
    expect(JSON.parse(json)).toEqual({
      app: "Toolbox",
      localOnly: true,
      categories: ["images", "pdf", "media"],
    });
    const back = convertYamlAndJson(json, "json-to-yaml");
    expect(back).toContain("app: Toolbox");
  });

  it("rejects empty or invalid YAML/JSON", () => {
    expect(() => convertYamlAndJson("", "yaml-to-json")).toThrow();
    expect(() => convertYamlAndJson("{invalid", "json-to-yaml")).toThrow();
    expect(() => convertYamlAndJson("a: [1, 2", "yaml-to-json")).toThrow();
  });

  it("handles large YAML objects cleanly", () => {
    const bigObj = Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`key_${i}`, i]));
    const yaml = convertYamlAndJson(JSON.stringify(bigObj), "json-to-yaml");
    const json = convertYamlAndJson(yaml, "yaml-to-json");
    expect(Object.keys(JSON.parse(json))).toHaveLength(500);
  });
});
