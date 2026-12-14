import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/shuffle-lines", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("shuffle-lines");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
