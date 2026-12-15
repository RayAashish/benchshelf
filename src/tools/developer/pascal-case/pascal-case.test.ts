import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Pascal Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("user_profile_card", "pascal")).toBe("UserProfileCard");
    expect(() => convertExtraIdentifierCase("", "pascal")).toThrow();
    expect(convertExtraIdentifierCase("alpha beta ".repeat(300), "pascal").length).toBeGreaterThan(
      200
    );
  });
});
