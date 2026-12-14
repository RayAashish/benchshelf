import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/jpg-to-webp", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("jpg-to-webp");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
