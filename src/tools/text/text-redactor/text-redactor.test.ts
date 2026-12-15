import { describe, expect, it } from "vitest";
import { redactSensitiveText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Text Redactor", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = redactSensitiveText("mail a@example.com ip 10.0.0.1");
    expect(r.output).toContain("[REDACTED EMAIL]");
    expect(r.output).toContain("[REDACTED IP]");
    expect(() => redactSensitiveText("")).toThrow();
    expect(redactSensitiveText("a@example.com ".repeat(300)).redactedCount).toBe(300);
  });
});
