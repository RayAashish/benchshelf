import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/amount-in-words", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("amount-in-words");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
