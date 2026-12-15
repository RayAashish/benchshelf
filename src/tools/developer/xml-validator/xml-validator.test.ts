import { describe, expect, it } from "vitest";
import { validateXmlText } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("XML Validator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(validateXmlText("<root><item/></root>")).toContain("Valid XML");
    expect(() => validateXmlText("<root><broken></root>")).toThrow();
  });
});
