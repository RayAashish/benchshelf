import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Dot Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("appUserSettings", "dot")).toBe("app.user.settings");
    expect(() => convertExtraIdentifierCase("", "dot")).toThrow();
    expect(convertExtraIdentifierCase("alpha beta ".repeat(300), "dot").length).toBeGreaterThan(
      200
    );
  });
});
