import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/noise-texture-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("noise-texture-generator");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
