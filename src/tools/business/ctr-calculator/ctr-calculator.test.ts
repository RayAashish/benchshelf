import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("business/ctr-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("ctr-calculator");
    expect(tool.category).toBe("business");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
