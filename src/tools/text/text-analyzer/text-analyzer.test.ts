import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/text-analyzer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("text-analyzer");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
