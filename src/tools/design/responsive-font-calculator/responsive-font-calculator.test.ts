import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("design/responsive-font-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("responsive-font-calculator");
    expect(tool.category).toBe("design");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
