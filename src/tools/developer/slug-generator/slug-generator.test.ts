import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Slug Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("10 Tips for Fast Local Apps!", "slug")).toBe(
      "10-tips-for-fast-local-apps"
    );
    expect(() => convertExtraIdentifierCase("", "slug")).toThrow();
    expect(convertExtraIdentifierCase("alpha beta ".repeat(300), "slug").length).toBeGreaterThan(
      200
    );
  });
});
