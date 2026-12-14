import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/git-branch-name", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("git-branch-name");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
