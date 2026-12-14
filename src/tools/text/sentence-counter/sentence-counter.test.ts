import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/sentence-counter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("sentence-counter");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
