import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("data/csv-delimiter-converter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("csv-delimiter-converter");
    expect(tool.category).toBe("data");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
