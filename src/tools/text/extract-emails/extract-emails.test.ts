import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Emails", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = extractTextPattern("hi a@example.com and b@example.org and a@example.com", "emails");
    expect(r.matches).toEqual(["a@example.com", "b@example.org"]);
    expect(() => extractTextPattern("", "emails")).toThrow();
    expect(extractTextPattern("u@example.com ".repeat(400), "emails").matches).toHaveLength(1);
  });
});
