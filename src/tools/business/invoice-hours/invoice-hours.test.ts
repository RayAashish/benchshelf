import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("business/invoice-hours", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("invoice-hours");
    expect(tool.category).toBe("business");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
