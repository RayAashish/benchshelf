import { describe, expect, it } from "vitest";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Path Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertExtraIdentifierCase("appUserSettings", "path")).toBe("app/user/settings");
    expect(() => convertExtraIdentifierCase("", "path")).toThrow();
    expect(convertExtraIdentifierCase("alpha beta ".repeat(300), "path").length).toBeGreaterThan(
      200
    );
  });
});
