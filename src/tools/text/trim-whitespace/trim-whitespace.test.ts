import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/trim-whitespace", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("trim-whitespace");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
