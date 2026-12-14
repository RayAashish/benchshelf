import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("design/spacing-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("spacing-calculator");
    expect(tool.category).toBe("design");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
