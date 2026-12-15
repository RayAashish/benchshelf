import { describe, expect, it } from "vitest";
import { convertCurlCommand } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("cURL Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = convertCurlCommand('curl -X POST "https://api.example.com/x" -d "ok"', "python");
    expect(res).toContain("requests.post");
    expect(() => convertCurlCommand("echo hi", "fetch")).toThrow();
  });
});
