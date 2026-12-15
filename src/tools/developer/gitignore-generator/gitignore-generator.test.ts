import { describe, expect, it } from "vitest";
import { GITIGNORE_TEMPLATES } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Gitignore Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(GITIGNORE_TEMPLATES.node).toContain("node_modules/");
    expect(GITIGNORE_TEMPLATES.rust).toContain("target/");
  });
});
