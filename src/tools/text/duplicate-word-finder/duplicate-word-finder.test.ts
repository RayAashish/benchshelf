import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/duplicate-word-finder", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("duplicate-word-finder");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
