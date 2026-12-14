import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("design/font-inspector", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("font-inspector");
    expect(tool.category).toBe("design");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
