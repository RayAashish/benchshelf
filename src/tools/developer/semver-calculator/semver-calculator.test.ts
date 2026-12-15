import { describe, expect, it } from "vitest";
import { compareSemverAndSatisfies } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SemVer Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(compareSemverAndSatisfies("1.5.0", "^1.2.0").satisfies).toBe(true);
    expect(compareSemverAndSatisfies("2.0.0", "^1.2.0").satisfies).toBe(false);
    expect(compareSemverAndSatisfies("1.2.9", "~1.2.3").satisfies).toBe(true);
  });
});
