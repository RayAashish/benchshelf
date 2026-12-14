import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/fuel-cost-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("fuel-cost-calculator");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
