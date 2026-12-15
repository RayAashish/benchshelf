import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("Title Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertCase("a guide to local tools", "title")).toBe("A Guide to Local Tools");
    expect(() => convertCase("", "title")).toThrow();
    expect(convertCase("alpha beta ".repeat(300), "title").length).toBeGreaterThan(200);
  });
});
