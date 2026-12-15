import { describe, expect, it } from "vitest";
import { findCsvMissing } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Missing", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = findCsvMissing("a,b\n1,\n2,NA");
    expect(r.missingCount).toBe(2);
    expect(() => findCsvMissing("")).toThrow();
    const ok = findCsvMissing(["a,b", ...Array.from({ length: 300 }, () => "1,2")].join("\n"));
    expect(ok.missingCount).toBe(0);
  });
});
