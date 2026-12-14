import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("business/revenue-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("revenue-calculator");
    expect(tool.category).toBe("business");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
