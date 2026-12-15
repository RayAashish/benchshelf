import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Fancy To Plain Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("𝐇𝐞𝐥𝐥𝐨", "plain")).toBe("Hello");
    expect(() => styleUnicodeText("", "plain")).toThrow();
    expect(styleUnicodeText("a\u0336".repeat(500), "plain")).toBe("a".repeat(500));
  });
});
