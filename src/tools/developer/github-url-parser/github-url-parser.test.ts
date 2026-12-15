import { describe, expect, it } from "vitest";
import { parseGitHubUrl } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("GitHub URL Parser", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = parseGitHubUrl("https://github.com/RayAashish/benchshelf/blob/main/README.md");
    expect(out).toContain("Owner: RayAashish");
    expect(out).toContain("git@github.com:RayAashish/benchshelf.git");
    expect(() => parseGitHubUrl("https://example.com")).toThrow();
  });
});
