import { describe, expect, it } from "vitest";
import { jsonToTypeScript } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON to Typescript", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const ts = jsonToTypeScript('{"id":1,"meta":{"ok":true}}', "Config");
    expect(ts).toContain("export interface Config");
    expect(() => jsonToTypeScript("{bad")).toThrow();
    const big = JSON.stringify(
      Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`f${i}`, "x"]))
    );
    expect(jsonToTypeScript(big, "Big")).toContain("f199: string;");
  });
});
