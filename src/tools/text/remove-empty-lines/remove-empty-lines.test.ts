import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/remove-empty-lines", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("remove-empty-lines");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
