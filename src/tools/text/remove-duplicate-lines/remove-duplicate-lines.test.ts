import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/remove-duplicate-lines", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("remove-duplicate-lines");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
