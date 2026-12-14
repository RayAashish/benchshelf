import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("design/svg-optimizer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("svg-optimizer");
    expect(tool.category).toBe("design");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
