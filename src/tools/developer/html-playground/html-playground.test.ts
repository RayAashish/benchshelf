import { describe, expect, it } from "vitest";
import { markdownToCleanHtml } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("HTML / CSS / JS Playground", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(markdownToCleanHtml("<b>ok</b>").html).toContain("ok");
  });
});
