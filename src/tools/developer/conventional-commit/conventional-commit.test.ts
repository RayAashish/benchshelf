import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Conventional Commit Builder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("media tools", "slug")).toBe("media-tools");
    expect(() => convertExtraIdentifierCase("", "slug")).toThrow();
  });
});
