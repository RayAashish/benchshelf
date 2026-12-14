import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/gif-to-png", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("gif-to-png");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
