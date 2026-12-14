import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/extract-numbers", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("extract-numbers");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
