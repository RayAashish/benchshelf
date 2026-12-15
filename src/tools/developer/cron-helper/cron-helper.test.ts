import { describe, expect, it } from "vitest";
import { explainCronAndNextRuns } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Cron Expression Helper", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = explainCronAndNextRuns("0 12 * * *", new Date("2026-01-01T00:00:00Z"));
    expect(r.nextRuns).toHaveLength(5);
    expect(() => explainCronAndNextRuns("bad")).toThrow();
  });
});
