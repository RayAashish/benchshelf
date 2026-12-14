import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/fraction-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("fraction-calculator");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
