import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/git-commands", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("git-commands");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
