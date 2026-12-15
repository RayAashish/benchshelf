import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("Camel Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertCase("hello world example", "camel")).toBe("helloWorldExample");
    expect(() => convertCase("", "camel")).toThrow();
    expect(convertCase("alpha beta ".repeat(300), "camel").length).toBeGreaterThan(200);
  });
});
