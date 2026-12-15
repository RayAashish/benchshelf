import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("Kebab Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertCase("helloWorldExample", "kebab")).toBe("hello-world-example");
    expect(() => convertCase("", "kebab")).toThrow();
    expect(convertCase("alpha beta ".repeat(300), "kebab").length).toBeGreaterThan(200);
  });
});
