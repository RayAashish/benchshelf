import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("design/css-noise-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("css-noise-generator");
    expect(tool.category).toBe("design");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
