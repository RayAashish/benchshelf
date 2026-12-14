import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("career/cover-letter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("cover-letter");
    expect(tool.category).toBe("career");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
