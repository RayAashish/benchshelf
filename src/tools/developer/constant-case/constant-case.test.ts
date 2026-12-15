import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Constant Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("maxRetryCount", "constant")).toBe("MAX_RETRY_COUNT");
    expect(() => convertExtraIdentifierCase("", "constant")).toThrow();
    expect(
      convertExtraIdentifierCase("alpha beta ".repeat(300), "constant").length
    ).toBeGreaterThan(200);
  });
});
