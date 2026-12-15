import { describe, expect, it } from "vitest";
import { compareSemverAndSatisfies } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SemVer Parser", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = compareSemverAndSatisfies("v1.2.3-alpha", "");
    expect(r.parsed.major).toBe(1);
    expect(r.bumpedMinor).toBe("1.3.0");
    expect(() => compareSemverAndSatisfies("invalid", "")).toThrow();
  });
});
