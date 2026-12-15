import { describe, expect, it } from "vitest";
import { cleanClipboardText } from "../../../core/engines/extraToolsEngine";
describe("clipboard-cleaner", () => {
  it("removes HTML tags, invisible zero-width chars, and curly quotes", () => {
    const res = cleanClipboardText("<p>“Hello\u200B World”\u00A0— test</p>");
    expect(res.cleaned).toBe('"Hello World" - test');
    expect(res.removedCount).toBeGreaterThan(5);
  });
});
