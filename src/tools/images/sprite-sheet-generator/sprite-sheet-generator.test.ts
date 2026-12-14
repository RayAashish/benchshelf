import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/sprite-sheet-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("sprite-sheet-generator");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
