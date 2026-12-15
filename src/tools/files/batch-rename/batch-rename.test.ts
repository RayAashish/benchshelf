import { describe, expect, it } from "vitest";
import { computeBatchRenamePlan } from "../../../core/engines/fileToolsEngine";
describe("batch-rename", () => {
  it("applies find/replace, slug case, numbering, and deduplicates collisions", () => {
    const plan = computeBatchRenamePlan(["IMG Photo 1.jpg", "IMG Photo 1.jpg"], {
      find: "IMG ",
      replace: "",
      prefix: "trip-",
      caseMode: "slug",
      addSequence: true,
      padLength: 3,
    });
    expect(plan[0].renamed).toBe("trip-photo-1-001.jpg");
    expect(plan[1].renamed).toBe("trip-photo-1-002.jpg");
  });
  it("rejects empty file lists", () => {
    expect(() => computeBatchRenamePlan([])).toThrow();
  });
});
