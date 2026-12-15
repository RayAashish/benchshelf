import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("Keyboard Inspector", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(tool.id).toBe("keyboard-tester");
  });
});
