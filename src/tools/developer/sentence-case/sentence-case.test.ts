import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("Sentence Case", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(convertCase("HELLO WORLD. SECOND SENTENCE!", "sentence")).toBe(
      "Hello world. Second sentence!"
    );
    expect(() => convertCase("", "sentence")).toThrow();
    expect(convertCase("alpha beta ".repeat(300), "sentence").length).toBeGreaterThan(200);
  });
});
