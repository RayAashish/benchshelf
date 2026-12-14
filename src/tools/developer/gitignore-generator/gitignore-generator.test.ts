import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/gitignore-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("gitignore-generator");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
