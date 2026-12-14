import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("social/hashtags", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("hashtags");
    expect(tool.category).toBe("social");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
