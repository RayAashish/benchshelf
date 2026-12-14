import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/paragraph-counter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("paragraph-counter");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
