import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/italic-text-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("italic-text-generator");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
