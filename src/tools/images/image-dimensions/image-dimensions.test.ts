import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/image-dimensions", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("image-dimensions");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
