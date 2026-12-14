import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/text-diff", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("text-diff");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
