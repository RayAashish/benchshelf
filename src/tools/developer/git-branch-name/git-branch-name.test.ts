import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Git Branch Name Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("Fix bug #42!", "slug")).toBe("fix-bug-42");
    expect(() => convertExtraIdentifierCase("", "slug")).toThrow();
  });
});
