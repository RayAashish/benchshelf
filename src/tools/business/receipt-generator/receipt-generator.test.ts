import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("business/receipt-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("receipt-generator");
    expect(tool.category).toBe("business");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
