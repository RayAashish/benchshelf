import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/conventional-commit", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("conventional-commit");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
