import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/reverse-lines", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("reverse-lines");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
