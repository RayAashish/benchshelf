import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/javascript-playground", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("javascript-playground");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
