import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/pixel-art-maker", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pixel-art-maker");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
